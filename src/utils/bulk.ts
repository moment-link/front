// src/utils/bulk.ts
// 여러 건을 한 번에 처리하고, 성공과 실패를 나눠서 돌려준다. (일괄 승인 API가 없어 건별 요청을 묶는다)

/**
 * @property succeeded 성공한 id
 * @property failed 실패한 id
 */
export interface BulkResult<Id> {
  succeeded: Id[];
  failed: Id[];
}

/** 동시에 보내는 요청 수 (서버에 한꺼번에 몰리지 않게) */
const CONCURRENCY = 5;

/**
 * @param ids 처리할 id 목록
 * @param task id 하나를 처리하는 함수
 * @example const result = await runBulk(selectedIds, (id) => changePublication(eventId, id, 'APPROVED'));
 */
export const runBulk = async <Id>(
  ids: Id[],
  task: (id: Id) => Promise<unknown>,
): Promise<BulkResult<Id>> => {
  const result: BulkResult<Id> = { succeeded: [], failed: [] };
  for (let i = 0; i < ids.length; i += CONCURRENCY) {
    const chunk = ids.slice(i, i + CONCURRENCY);
    const settled = await Promise.allSettled(chunk.map((id) => task(id)));
    settled.forEach((s, index) => {
      (s.status === 'fulfilled' ? result.succeeded : result.failed).push(chunk[index]);
    });
  }
  return result;
};
