import {fetchAll} from '@/common/fetchAll'

describe('fetchAll', () => {
  it('requests pages until the server reports no more', async () => {
    const getPage = jest
      .fn()
      .mockResolvedValueOnce({users: [{id: 'u1'}, {id: 'u2'}], more: true})
      .mockResolvedValueOnce({users: [{id: 'u3'}], more: false})

    expect(await fetchAll(getPage, 'users')).toEqual([{id: 'u1'}, {id: 'u2'}, {id: 'u3'}])
    expect(getPage.mock.calls).toEqual([[{page: 1, 'page-size': 1000}], [{page: 2, 'page-size': 1000}]])
  })

  it('makes one request for an empty list', async () => {
    const getPage = jest.fn().mockResolvedValue({status: 'ok', message: 'not found', users: [], total: 0})

    expect(await fetchAll(getPage, 'users')).toEqual([])
    expect(getPage).toHaveBeenCalledTimes(1)
  })

  it('stops at an empty page even if the server says there are more', async () => {
    const getPage = jest
      .fn()
      .mockResolvedValueOnce({users: [{id: 'u1'}], more: true})
      .mockResolvedValue({users: [], more: true})

    expect(await fetchAll(getPage, 'users')).toEqual([{id: 'u1'}])
    expect(getPage).toHaveBeenCalledTimes(2)
  })

  it('rejects when a page fails', async () => {
    const getPage = jest
      .fn()
      .mockResolvedValueOnce({users: [{id: 'u1'}], more: true})
      .mockRejectedValueOnce(new Error('fail'))

    await expect(fetchAll(getPage, 'users')).rejects.toThrow('fail')
  })
})
