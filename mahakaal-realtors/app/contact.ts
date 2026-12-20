export const defaults={phone:'+917056155593',email:'',office:'',whatsapp:true}
export function dial(phone:string){const digits=phone.replace(/\D/g,'');return digits.length===10?'91'+digits:digits}
