/// <reference types="vite/client" />

import type { LaravelStudioAPI } from '../electron/preload'

declare global {
  interface Window {
    laravelStudio: LaravelStudioAPI
  }
}
