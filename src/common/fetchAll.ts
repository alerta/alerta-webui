const PAGE_SIZE = 1000

// List endpoints return one page per request, and set `more` while pages remain.
export async function fetchAll(getPage: (query: object) => Promise<any>, key: string): Promise<any[]> {
  const items: any[] = []
  for (let page = 1; ; page++) {
    const response = await getPage({page, 'page-size': PAGE_SIZE})
    const pageItems = response[key] || []
    items.push(...pageItems)
    if (!response.more || !pageItems.length) return items
  }
}
