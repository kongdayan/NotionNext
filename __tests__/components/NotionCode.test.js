import { render, screen } from '@testing-library/react'
import NotionCode from '@/components/NotionCode'

jest.mock(
  'next/dynamic',
  () => () =>
    function TestCode() {
      return <pre data-testid='code'>const value = 1</pre>
    }
)

it('allows a delayed sibling to mount after Prism reparents the code pre', () => {
  const Article = ({ ready }) => (
    <main>
      {ready && <span>delayed equation</span>}
      <NotionCode />
    </main>
  )
  const { rerender, unmount } = render(<Article ready={false} />)
  const pre = screen.getByTestId('code')
  const toolbar = document.createElement('div')
  toolbar.className = 'code-toolbar'
  pre.parentElement.insertBefore(toolbar, pre)
  toolbar.appendChild(pre)
  expect(() => rerender(<Article ready />)).not.toThrow()
  expect(screen.getByText('delayed equation')).toBeInTheDocument()
  expect(screen.getByTestId('code').parentElement).toBe(toolbar)
  expect(() => unmount()).not.toThrow()
})
