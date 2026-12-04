import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/anton'
import '@fontsource-variable/inter-tight'
import '@fontsource/jetbrains-mono/400.css'
import './styles.css'
import { director } from './engine/director'
import { frames } from './engine/frames'
import { LayerCtx } from './engine/hooks'
import Stage from './components/Stage'
import { Preloader, HUD, Cursor } from './components/Chrome'
import Hero from './scenes/Hero'
import About from './scenes/About'
import Work from './scenes/Work'
import Journey from './scenes/Journey'
import Skills from './scenes/Skills'
import Awards from './scenes/Awards'
import Contact from './scenes/Contact'

function App() {
  const [layers, setLayers] = useState<{ back: HTMLElement | null; front: HTMLElement | null }>({ back: null, front: null })
  const [back, setBack] = useState<HTMLElement | null>(null)
  const [front, setFront] = useState<HTMLElement | null>(null)
  useEffect(() => { setLayers({ back, front }) }, [back, front])
  useEffect(() => {
    if (!layers.back) return
    director.init()
    frames.init().then(() => frames.load())
  }, [layers.back])
  return (
    <LayerCtx.Provider value={layers}>
      <div className="layer-back" ref={setBack} />
      <Stage />
      <div className="layer-front" ref={setFront} />
      <main>
        <Hero /><About /><Work /><Journey /><Skills /><Awards /><Contact />
      </main>
      <HUD />
      <Cursor />
      <Preloader />
    </LayerCtx.Provider>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
