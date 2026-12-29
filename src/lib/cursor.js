import { reactive } from 'vue'

/** Shared state for the small label that trails the pointer over projects. */
export const cursor = reactive({ visible: false, label: '' })

export function showCursor(label) {
  cursor.label = label
  cursor.visible = true
}

export function hideCursor() {
  cursor.visible = false
}
