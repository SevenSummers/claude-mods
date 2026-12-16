import { expect, test } from 'claude-code/testing'

const BACKDROP = {
  plugin: 'matrix-rain',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: {
    scene: 'digital-rain',
    plugin: 'matrix-rain',
    glass: { blur: 3, tint: '#010604', opacity: 0.55 },
    overrideColorScheme: 'dark',
  },
} as const

function engine(on: Parameters<Parameters<typeof test>[1]>[1]) {
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('session.usage', () => ({ value: { context: { percent: 40 } } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'backdrop' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  // What the engine draws when the mod passes: nothing of the rain.
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
}

test('the rain draws on desktop and mobile', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BACKDROP, surface })
    expect(await ui.find({ type: 'Svg' })).toBeTruthy()
    await ui.unmount()
  }
})

test('a surface with another name that asks for the backdrop still gets the rain', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  // A project thread's client, say, reporting a surface name of its own.
  const ui = await $.ui.mount({ ...BACKDROP, surface: 'vscode' })
  expect(await ui.find({ type: 'Svg' })).toBeTruthy()
  await ui.unmount()
})

test('another scene is left to the engine', async ($, on) => {
  engine(on)
  const ui = await $.ui.mount({
    ...BACKDROP,
    props: { ...BACKDROP.props, scene: 'lagoon', plugin: 'other' },
    surface: 'desktop',
  })
  expect(await ui.find({ type: 'Svg' })).toBeFalsy()
  expect((await ui.find({ type: 'Text' }))?.text).toBe('engine')
  await ui.unmount()
})

test('/matrix-rain-debug reports the hooks that fired and the surface', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...BACKDROP, surface: 'mobile' })
  await ui.unmount()
  const out = await $.command.run({ command: 'matrix-rain-debug', args: '' })
  expect(JSON.stringify(out)).toMatch(/session\.start/)
  expect(JSON.stringify(out)).toMatch(/mobile ×1/)
})
