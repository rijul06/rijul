import {getDb} from '../../../db'
import {contacts} from '../../../db/schema'
import {defaults} from '../../contact'
export const dynamic='force-dynamic'
export async function GET(){
 return Response.json((await getDb().select().from(contacts).limit(1))[0]||defaults,{headers:{'Cache-Control':'no-store'}})
}
