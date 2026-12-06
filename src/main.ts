// Composition root (AD-2, AD-19): the only place that creates the store (and later the engine and
// platform), wires them together and mounts the UI.
import { mount } from 'svelte'
import { createFirstLaunchProject, createProjectStore } from './store'
import './ui/app.css'
import App from './ui/App.svelte'

const store = createProjectStore(createFirstLaunchProject())

const app = mount(App, {
  target: document.getElementById('app')!,
  props: { store },
})

export default app
