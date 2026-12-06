// Composition root (AD-2): the only place that wires store, engine and platform
// together and mounts the UI. Story 1.1 only mounts the placeholder screen.
import { mount } from 'svelte'
import './ui/app.css'
import App from './ui/App.svelte'

const app = mount(App, {
  target: document.getElementById('app')!,
})

export default app
