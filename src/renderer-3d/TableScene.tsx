import { Canvas, useThree } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Suspense, useEffect, useMemo } from 'react'
import { NeutralToneMapping, PCFShadowMap, Raycaster, Vector2 } from 'three'
import { registerPicker, startDrag } from '../app/drag.ts'
import { useSession, usePlayerView } from '../app/hooks.ts'
import { find, type StatusTarget, type TableObject, type TableState, type TokenCounts } from '../engine/index.ts'
import { defaultFaceColor } from '../renderer-2d/colors.ts'
import { CameraRig } from './CameraRig.tsx'
import { Die } from './Die.tsx'
import { Frame, LandingPreview } from './Frame.tsx'
import { Label } from './Label.tsx'
import { LivePointers } from './LivePointers.tsx'
import { Piece, Sheet } from './Material.tsx'
import { objectSize, tableExtent, toScene, unitsPerMm, type Extent } from './measures.ts'
import { Movable } from './Movable.tsx'
import { Lights, Room, Tabletop } from './Room.tsx'
import { SceneContext } from './scene-context.ts'
import { useIsSelected, useTableClick } from './table-click.ts'
import { TextureCache } from './textures.ts'

/** Der Spieltisch in 3D. Zeichnet nur bei Änderungen neu, um Akku zu sparen. */
export default function TableScene() {
  const { manifest, state } = useSession()
  const { scenarioId } = state.table
  const extent = useMemo(() => tableExtent(manifest, scenarioId), [manifest, scenarioId])
  return (
    <Canvas
      shadows={{ type: PCFShadowMap }}
      frameloop="demand"
      camera={{ fov: 40, near: 0.1, far: 100 }}
      // Neutral verfälscht die Farben von Karten und Plänen am wenigsten.
      gl={{ toneMapping: NeutralToneMapping }}
      fallback={<p className="p-6">Dieser Browser kann den 3D-Tisch nicht darstellen (WebGL fehlt).</p>}
    >
      <Room />
      <Lights extent={extent} />
      <CameraRig extent={extent} />
      <SceneContents extent={extent} />
    </Canvas>
  )
}

function SceneContents({ extent }: { extent: Extent }) {
  const { manifest, assets, room, replayRevision } = useSession()
  const { table } = usePlayerView()
  const invalidate = useThree((three) => three.invalidate)
  const maxTextureSize = useThree((three) => three.gl.capabilities.maxTextureSize)
  const textures = useMemo(() => new TextureCache(assets.get, invalidate, maxTextureSize), [assets, invalidate, maxTextureSize])
  useEffect(() => () => textures.dispose(), [textures])

  return (
    <SceneContext value={textures}>
      <Picker />
      <Surface extent={extent} />
      <LandingPreview extent={extent} />
      {room && replayRevision === null && <LivePointers extent={extent} />}
      {manifest.zones.map((zone) => (
        <Zone key={zone.id} zoneId={zone.id} tokens={table.statusTokens.zones[zone.id]} />
      ))}
      {Object.entries(table.piles).map(([id, pile]) => (
        <Pile key={id} id={id} pile={pile} />
      ))}
      {Object.entries(table.objects).map(([id, object]) => (
        <Movable key={id} id={id} object={object} extent={extent}>
          <ObjectShape id={id} object={object} table={table} />
          <TokenDiscs tokens={table.statusTokens.objects[id]} height={objectSize(manifest, object).height} target={{ type: 'object', id }} />
        </Movable>
      ))}
    </SceneContext>
  )
}

/** Sagt der 2D-Oberfläche, was unter einem Bildschirmpunkt liegt. */
function Picker() {
  const { gl, camera, scene } = useThree()
  useEffect(() => {
    const raycaster = new Raycaster()
    return registerPicker((clientX, clientY) => {
      const { left, top, width, height } = gl.domElement.getBoundingClientRect()
      raycaster.setFromCamera(new Vector2(((clientX - left) / width) * 2 - 1, 1 - ((clientY - top) / height) * 2), camera)
      const hit = raycaster.intersectObjects(scene.children, true)[0]
      if (!hit) return null
      let node = hit.object
      while (node.parent && node.userData.objectId === undefined) node = node.parent
      const objectId = (node.userData.objectId as string | undefined) ?? null
      return { x: hit.point.x / unitsPerMm, z: hit.point.z / unitsPerMm, objectId }
    })
  }, [gl, camera, scene])
  return null
}

/** Tischplatte. Klick legt die gewählte Handkarte ab oder hebt die Auswahl auf. */
function Surface({ extent }: { extent: Extent }) {
  const { clickAt } = useTableClick()
  return (
    <group
      onClick={(event) => {
        if (event.delta < 5) clickAt(event, null)
      }}
    >
      <Tabletop extent={extent} />
    </group>
  )
}

function Zone({ zoneId, tokens }: { zoneId: string; tokens: TokenCounts | undefined }) {
  const { manifest } = useSession()
  const { clickAt } = useTableClick()
  const isSelected = useIsSelected({ kind: 'zone', id: zoneId })
  const zone = find(manifest.zones, zoneId, 'Zone')
  const [x, y, z] = toScene(zone.position)
  const [width, depth] = [zone.size.width * unitsPerMm, zone.size.depth * unitsPerMm]
  const labelWidth = Math.max(width, 0.7)
  return (
    <group position={[x, y, z]}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.0005} raycast={() => null}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial color={isSelected ? '#fde68a' : '#ffffff'} transparent opacity={isSelected ? 0.35 : 0.1} depthWrite={false} />
      </mesh>
      <group position={[0, 0.001, depth / 2 + 0.09]} rotation-x={-Math.PI / 2}>
        <mesh onClick={(event) => clickAt(event, { kind: 'zone', id: zoneId })}>
          <planeGeometry args={[labelWidth, 0.16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <Label text={zone.name} color="#ffffff" height={0.13} aspect={Math.min(8, labelWidth / 0.13)} />
      </group>
      <group position={[-width / 2 + 0.12, 0.04, -depth / 2 + 0.12]}>
        <TokenDiscs tokens={tokens} height={0} target={{ type: 'zone', id: zoneId }} />
      </group>
    </group>
  )
}

function Pile({ id, pile }: { id: string; pile: TableState['piles'][string] }) {
  const { manifest } = useSession()
  const { clickAt } = useTableClick()
  const isSelected = useIsSelected({ kind: 'pile', id })
  const { back, cardSize } = find(manifest.decks, pile.deckId, 'Deck')
  const { position } = find(manifest.zones, pile.zoneId, 'Zone')
  if (pile.count === 0) return null
  const size = { ...cardSize, height: Math.max(cardSize.height, 0.3) * pile.count }
  return (
    <group position={toScene(position)} onClick={(event) => event.delta < 5 && clickAt(event, { kind: 'pile', id })}>
      <Sheet face={back} size={size} edgeColor="#ece7da" />
      {isSelected && <Frame width={cardSize.width} depth={cardSize.depth} color="#facc15" />}
    </group>
  )
}

function ObjectShape({ id, object, table }: { id: string; object: TableObject; table: TableState }) {
  const { manifest } = useSession()
  const size = objectSize(manifest, object)
  if (object.kind === 'concealed') {
    return <Sheet face={find(manifest.decks, object.deckId, 'Deck').back} size={size} edgeColor="#ece7da" />
  }
  const component = find(manifest.components, object.componentId, 'Material')
  switch (component.kind) {
    case 'card':
      return <Sheet face={component.front} size={size} edgeColor="#ece7da" />
    case 'board':
      return <Sheet face={component.face} size={size} edgeColor={component.face.color ?? defaultFaceColor} />
    case 'piece':
      return <Piece component={component} />
    case 'die':
      return (
        // Die Physik lädt als WebAssembly nach.
        <Suspense fallback={null}>
          <Physics paused>
            <Die component={component} value={object.dieValue ?? 1} rollSeq={lastRoll(table, id)} />
          </Physics>
        </Suspense>
      )
  }
}

const lastRoll = (table: TableState, objectId: string) =>
  table.actionLog.findLast(({ action }) => action.type === 'ROLL_DICE' && action.results.some((r) => r.objectId === objectId))?.seq ?? 0

/** Marker als kleine Scheiben auf einem Objekt oder in der Ecke einer Zone. Lassen sich woandershin ziehen. */
function TokenDiscs({ tokens, height, target }: { tokens: TokenCounts | undefined; height: number; target: StatusTarget }) {
  const { manifest } = useSession()
  const controls = useThree((three) => three.controls) as { enabled: boolean } | null
  return Object.entries(tokens ?? {}).map(([statusTokenId, count], i) => {
    const token = find(manifest.statusTokens, statusTokenId, 'Marker')
    return Array.from({ length: Math.min(count, 5) }, (_, level) => (
      <mesh
        key={`${statusTokenId}-${level}`}
        position={[i * 0.17, height * unitsPerMm + 0.015 + level * 0.032, 0]}
        castShadow
        receiveShadow
        onPointerDown={(event) => {
          if (event.button !== 0) return
          event.stopPropagation()
          if (controls) controls.enabled = false
          startDrag(event, { kind: 'token', statusTokenId, from: target }, () => {
            if (controls) controls.enabled = true
          })
        }}
      >
        <cylinderGeometry args={[0.08, 0.08, 0.028, 32]} />
        <meshStandardMaterial color={token.color} roughness={0.45} />
      </mesh>
    ))
  })
}
