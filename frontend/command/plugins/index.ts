import type { CommandPlugin } from '../types.ts'
import { navigationPlugin } from './navigation.ts'

export const plugins: readonly CommandPlugin[] = [navigationPlugin]
