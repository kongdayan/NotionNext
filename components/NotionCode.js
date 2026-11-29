import dynamic from 'next/dynamic'

const Code = dynamic(
  () => import('react-notion-x/build/third-party/code').then(m => m.Code),
  { ssr: false }
)

export default function NotionCode(props) {
  // Prism's toolbar reparents <pre>. Keep a stable React-owned sibling anchor
  // so late equations/embeds can mount without referencing the moved node.
  return (
    <div className='notion-code-host w-full min-w-0'>
      <Code {...props} />
    </div>
  )
}
