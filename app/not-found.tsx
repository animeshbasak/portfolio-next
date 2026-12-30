import Shell from '../components/site/Shell'
export const metadata = { title: 'Page not found', robots: { index: false } }
export default function NotFound() { return <Shell><h1>That page is not here</h1><p className="lead">It may have moved. Try one of these.</p><div className="btns"><a className="btn" href="/">Start from the film</a><a className="btn o" href="/work">Work</a><a className="btn o" href="/apps">Apps</a></div></Shell> }
