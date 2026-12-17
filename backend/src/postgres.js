import pg from 'pg';
import { readFileSync } from 'node:fs';

export function postgresStore(connectionString) {
    const pool = new pg.Pool({ connectionString, max: 4, connectionTimeoutMillis: 8000,
        ssl: { ca: readFileSync(new URL('./supabase-root.crt', import.meta.url), 'utf8') } });
    pool.on('error', error => console.error('Idle database connection failed', error.code));
    const records = client => ({
        async get(name, id) {
            const result = await client.query('select body from tagtag.documents where collection=$1 and id=$2', [name,id]);
            return result.rows[0]?.body ?? null;
        },
        async set(name, id, body) {
            await client.query('insert into tagtag.documents values ($1,$2,$3) on conflict (collection,id) do update set body=excluded.body', [name,id,body]);
        },
        async delete(name, id) {
            await client.query('delete from tagtag.documents where collection=$1 and id=$2', [name,id]);
        }
    });
    return {
        ...records(pool),
        async query(name, filters=[], limit=1000, afterId) {
            const params=[name];
            const clauses=['collection=$1'];
            for (const [field, op, value] of filters) {
                const key=params.push(field);
                const val=params.push(JSON.stringify(value));
                const column=`body -> ($${key}::text)`;
                if (op==='in') clauses.push(`${column} in (select jsonb_array_elements($${val}::jsonb))`);
                else if (op==='==' || op==='<') clauses.push(`${column} ${op==='=='?'=':'<'} $${val}::jsonb`);
                else throw new Error('Unsupported document query');
            }
            if (afterId) clauses.push('id > $' + params.push(afterId));
            const count=params.push(limit);
            const result=await pool.query(`select body from tagtag.documents where ${clauses.join(' and ')} order by id limit $${count}`, params);
            return result.rows.map(row=>row.body);
        },
        async queryAuthoredPage({ownerId,status,limit,cursor}) {
            const result=await pool.query(`select body from tagtag.documents where collection='stickers'
                and body->>'authorId'=$1 and body->>'status'=$2
                and ($3::bigint is null or ((body->>'createdAt')::bigint,id)<($3::bigint,$4))
                order by (body->>'createdAt')::bigint desc,id desc limit $5`,
                [ownerId,status,cursor?.createdAt??null,cursor?.id??null,limit]);
            return result.rows.map(row=>row.body);
        },
        async transaction(callback) {
            for (let attempt=0;;attempt++) {
                const client=await pool.connect();
                try {
                    await client.query('begin isolation level serializable');
                    const value=await callback(records(client));
                    await client.query('commit');
                    return value;
                } catch (error) {
                    await client.query('rollback');
                    if (attempt>=4 || !['40001','40P01'].includes(error.code)) throw error;
                } finally { client.release(); }
            }
        }
    };
}
