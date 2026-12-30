import { homeHtml } from '../lib/site/home'
export const dynamic = 'force-static'
export function GET() {
  return new Response(homeHtml(), { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
