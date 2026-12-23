import { createContext, useContext } from 'react'
import type { TextureCache } from './textures.ts'

export const SceneContext = createContext<TextureCache | null>(null)

export function useTextures(): TextureCache {
  const textures = useContext(SceneContext)
  if (!textures) throw new Error('Nur innerhalb von TableScene verwenden.')
  return textures
}
