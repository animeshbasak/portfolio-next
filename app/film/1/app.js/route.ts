import { filmScript } from '../../../../lib/site/film-script'
export const dynamic = 'force-static'
export async function GET() {
  return new Response((await filmScript()).code, { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=31536000, immutable' } })
}
