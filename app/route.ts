import { homeHtml } from '../lib/site/home'
export const dynamic = 'force-static'
export async function GET() {
  return new Response(await homeHtml(), { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
