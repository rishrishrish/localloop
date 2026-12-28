const {chromium}=require('playwright');
(async()=>{let b=await chromium.launch({channel:'chrome'}),p=await b.newPage();try{
p.on('pageerror',console.error);await p.goto('http://127.0.0.1:4178')
const click=name=>p.getByRole('button',{name,exact:true}).first().click()
async function send(text){
await p.fill('#msg',text)
const response=p.waitForResponse(r=>r.url().endsWith('/api/chat'))
await click('Send')
console.log(await (await response).json())
await p.waitForTimeout(300)
}
await click('Chats');await send('I want 1 kg. What would it cost and do you deliver for free?')
await click('Business');await click('Enquiries');await send('What flavour and size did you want again?')
console.log('AI bubbles',await p.locator('.bubble strong').count())
}finally{await b.close()}})()
