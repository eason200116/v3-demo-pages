/* 工单详情（查看只读，系统处理中编辑仅转人工）：来源为当前3100 TicketDetailModal.vue、DetailLeft.vue、DetailRight.vue、detail/data.ts、DispatchLogBlock.vue、MemberOpenTicketsBlock.vue。
 * 动态字段/附件/三方/提款/历史的回退数据严格沿data.ts确定性mock算法；提供ticket.detail或env.getTicketDetail时优先共用同源fixture。
 * 唯一新增业务展示：会员ID正下方用env.renderMemberTags展示当前全部标签；不改会员/交易关系；普通查看只读，系统处理中编辑通过源原型本地派单适配执行转人工。
 */
(function(){'use strict';

const TYPE={"1": "会员账号解冻", "2": "忘记会员账号", "3": "修改登录密码", "4": "修改真实姓名", "5": "修改银行信息", "6": "存款未到账", "7": "取款未到账", "8": "修改IFSC", "9": "修改银行名称", "10": "删除USDT", "11": "删除银行卡", "12": "删除银行卡(自动化)", "13": "删除USDT(自动化)", "14": "修改登录密码(自动化)", "15": "其他问题", "16": "一对一客服", "17": "外部链接", "18": "删除PIX", "19": "新增USDT", "20": "删除USDT（新）", "21": "删除电子钱包（自动化）", "22": "删除电子钱包", "23": "校验域名合法性", "24": "全部取款方式(自动化)", "25": "USDT存款未到账", "26": "USDT取款未到账"},ITEM={"userId": "会员ID", "userName": "会员账号", "text": "短文本（40字内）", "imageUpload": "图片上传", "verifyCode": "图形验证码", "bankCardNo": "银行卡号", "ifsc": "IFSC", "bankName": "银行名称（手填）", "depositOrderNo": "充值订单号", "utr": "交易号", "orderAmount": "充值金额", "uploadFile": "PDF上传（旧）", "phoneEmailCode": "短信/邮箱验证码", "withdrawOrderNo": "提现订单号", "newPassword": "新密码", "bankCardName": "银行（下拉选择）", "withdrawAmount": "提现金额", "longText": "长文本（500字内）", "linkUrl": "链接地址", "pixType": "PIX类型选择", "pixAccount": "PIX账号", "cpf": "CPF", "usdtAddress": "USDT地址", "typeSelect": "类型选择", "email": "邮箱", "pdfUpload": "PDF上传", "videoUpload": "视频上传"},STATUS={"systemProcessing": "系统处理中", "pending": "待派单", "processing": "处理中", "rejected": "已驳回", "processed": "已处理"},LOG={"title": "处理详情", "empty": "暂无处理记录", "system": "系统", "reason": "原因：{reason}", "action": {"system": "系统派", "transfer": "转派", "designate": "指派", "return": "退回池", "reclaim": "收回", "timeout": "超时收回", "offDuty": "下班退回", "released": "变更退回", "helpDone": "处理完成交回", "helpReject": "无法处理", "submit": "提交", "reply": "回复", "finish": "处理完成", "rejectTicket": "驳回", "thirdQuery": "三方查询", "forward": "三方转发", "customMessage": "发三方信息", "autoRun": "系统自动处理", "pauseRelease": "暂停退回", "managerPause": "主管停止派单", "dispatchTimeout": "派单超时释放", "dispatchExtend": "延长派单超时"}, "say": {"system": "系统派给 {to}", "transfer": "{operator} 把单从 {from} 转给 {to}", "designate": "{operator} 指派给 {to}", "return": "{from} 退回派单池", "reclaim": "{operator} 收回了 {from} 手上的单", "timeout": "{from} 超时没有操作，系统收回", "offDuty": "{from} 下班，单子退回派单池", "released": "{from} 的权限、组别或账号状态变了，单子退回派单池", "submit": "会员 {id} 提交了工单，进入派单池", "reply": "{operator} 在一对一聊天里回复会员", "finish": "{operator} 处理完成，工单结束", "rejectTicket": "{operator} 驳回了工单", "submitNotLoggedIn": "会员 {id}（未登录）提交了工单，进入派单池", "submitGuest": "未登录访客提交了工单（没有会员ID），进入派单池", "thirdQuery": "{operator} 向三方查询订单", "forward": "{operator} 把工单转发给三方", "customMessage": "{operator} 给三方发了自定义信息", "autoRun": "系统自动处理", "pauseRelease": "{from} 暂停接单，单子退回派单池", "managerPause": "{operator} 暂停了 {from} 接单，单子退回派单池", "designateSelf": "{operator} 把单指派给自己", "transferSelf": "{operator} 把单从 {from} 转给自己", "dispatchTimeout": "{from} 派单超时还没处理完，系统收回派给别人", "dispatchExtend": "{operator} 延长了派单超时"}, "replyNote": "内容：{reason}", "resultNote": "结果：{reason}", "remarkNote": "备注（会员可见）：{reason}", "viewAll": "查看全部（{n}）"};
const receipt=(function(){// 原型示意图：会员上传的「付款成功截图」/「账户页截图」（2026-11-05 Cassie：附件要看起来像真的截图）。
// 画成手机 App 截图的样子（状态栏、标题栏、成功图标、金额、明细），金额 / 币种 / 交易号 / 时间都跟着工单走。
// 不画任何真实钱包或银行的 Logo、名称（避免冒用品牌），统一叫 e-Wallet / Bank Transfer；右下角小字标「原型示意图」。
// 纯函数、确定性（同一张单每次画出来一样），给工单详情、三方回复图片共用。
/* 以下颜色都是「示意图里的 App 画面」，不是后台界面主色 */
const THEMES = [
    { bar: '#0f9d58', soft: '#e7f6ee' } /* theme-exempt */,
    { bar: '#1565c0', soft: '#e8f0fb' } /* theme-exempt */,
    { bar: '#6a1b9a', soft: '#f3e8f8' } /* theme-exempt */,
    { bar: '#e8590c', soft: '#fdf0e7' } /* theme-exempt */,
    { bar: '#c2185b', soft: '#fbe9f0' } /* theme-exempt */,
];
const INK = '#1f2329'; /* theme-exempt */
const MUTED = '#8a919f'; /* theme-exempt */
const LINE = '#e5e8ee'; /* theme-exempt */
const OK = '#18a058'; /* theme-exempt */
const PAGE = '#f4f6f9'; /* theme-exempt */
const CURRENCY_SYMBOL = {
    INR: '₹',
    BRL: 'R$',
    PKR: 'Rs',
    VND: '₫',
    IDR: 'Rp',
    BDT: '৳',
    MMK: 'K',
    MYR: 'RM',
    NGN: '₦',
    EGP: 'E£',
    PHP: '₱',
    MXN: '$',
    COP: '$',
    CLP: '$',
    THB: '฿',
    USD: '$',
    USDT: 'USDT',
};
function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}
function esc(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function pad(n) {
    return String(n).padStart(2, '0');
}
function fmtTime(ms) {
    const d = new Date(ms);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
function fmtAmount(amount, currency) {
    const noDecimals = ['VND', 'IDR', 'MMK', 'CLP', 'COP'].includes(currency);
    const text = amount.toLocaleString('en-US', {
        minimumFractionDigits: noDecimals ? 0 : 2,
        maximumFractionDigits: noDecimals ? 0 : 2,
    });
    const symbol = CURRENCY_SYMBOL[currency] ?? currency;
    return symbol === 'USDT' ? `${text} USDT` : `${symbol} ${text}`;
}
/** 明细的一行；名称 + 值太长时值换到下一行（如 RRN Code For QRIS Deposit），回传下一行的 y */
function rows(startY, items) {
    let y = startY;
    let out = '';
    items.forEach(([label, value, color]) => {
        const twoLines = label.length + value.length > 32;
        out += `<text x="40" y="${y}" font-size="14" fill="${MUTED}" font-family="sans-serif">${esc(label)}</text>`;
        const vy = twoLines ? y + 20 : y;
        out += `<text x="320" y="${vy}" font-size="14" text-anchor="end" fill="${color ?? INK}" font-family="sans-serif">${esc(value)}</text>`;
        out += `<line x1="40" y1="${vy + 14}" x2="320" y2="${vy + 14}" stroke="${LINE}"/>`;
        y = vy + 44;
    });
    return out;
}
/** 产生示意截图（data:image/svg+xml） */
function mockReceiptSrc(opts) {
    const h = hash(opts.seed);
    const theme = THEMES[h % THEMES.length];
    const clock = new Date(opts.time);
    const statusTime = `${pad(clock.getHours())}:${pad(clock.getMinutes())}`;
    const tail = String(1000 + (h % 9000));
    const ref = `${(h % 900000) + 100000}${(h >>> 7) % 10000}`;
    const amountText = opts.amount != null ? fmtAmount(opts.amount, opts.currency) : '--';
    const head = `<rect width="360" height="680" fill="${PAGE}"/>` +
        // 手机状态栏
        `<rect width="360" height="28" fill="${theme.bar}"/>` +
        `<text x="16" y="19" font-size="12" fill="#fff" font-family="sans-serif">${statusTime}</text>` +
        `<rect x="300" y="10" width="22" height="10" rx="2" fill="none" stroke="#fff"/>` +
        `<rect x="302" y="12" width="${10 + (h % 9)}" height="6" fill="#fff"/>` +
        `<circle cx="284" cy="15" r="3" fill="#fff"/><circle cx="274" cy="15" r="3" fill="#fff"/>` +
        // App 标题栏
        `<rect y="28" width="360" height="52" fill="${theme.bar}"/>` +
        `<path d="M22 54l10-10M22 54l10 10" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    let body = '';
    if (opts.kind === 'account') {
        body =
            `<text x="180" y="61" font-size="17" text-anchor="middle" fill="#fff" font-family="sans-serif">My Account</text>` +
                `<rect x="20" y="100" width="320" height="150" rx="14" fill="${theme.bar}"/>` +
                `<text x="40" y="136" font-size="14" fill="#fff" opacity="0.85" font-family="sans-serif">Bank Account</text>` +
                `<text x="40" y="180" font-size="24" fill="#fff" font-family="monospace">**** **** ${tail}</text>` +
                `<text x="40" y="222" font-size="13" fill="#fff" opacity="0.85" font-family="sans-serif">Account Holder · Verified</text>` +
                `<rect x="20" y="270" width="320" height="230" rx="12" fill="#fff"/>` +
                rows(306, [
                    ['Account Type', 'Savings'],
                    ['Linked Mobile', `+** *** *** ${tail.slice(-3)}`],
                    ['Last Updated', fmtTime(opts.time)],
                    ['Status', 'Active', OK],
                ]);
    }
    else {
        const title = opts.kind === 'deposit' ? 'Payment Successful' : 'Transaction Details';
        body =
            `<text x="180" y="61" font-size="17" text-anchor="middle" fill="#fff" font-family="sans-serif">${opts.kind === 'deposit' ? 'e-Wallet' : 'Bank Transfer'}</text>` +
                `<rect x="20" y="100" width="320" height="196" rx="14" fill="#fff"/>` +
                `<circle cx="180" cy="150" r="30" fill="${theme.soft}"/>` +
                `<circle cx="180" cy="150" r="22" fill="${OK}"/>` +
                `<path d="M168 150l9 9 16-17" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
                `<text x="180" y="210" font-size="17" text-anchor="middle" fill="${INK}" font-family="sans-serif">${title}</text>` +
                `<text x="180" y="256" font-size="30" text-anchor="middle" fill="${INK}" font-family="sans-serif" font-weight="bold">${esc(amountText)}</text>` +
                `<rect x="20" y="312" width="320" height="262" rx="12" fill="#fff"/>` +
                rows(346, [
                    opts.txnLabel && opts.txnValue ? [opts.txnLabel, opts.txnValue] : ['Reference No.', ref],
                    ['Date & Time', fmtTime(opts.time)],
                    [opts.kind === 'deposit' ? 'To' : 'From', `Merchant ****${tail}`],
                    ['Payment Method', opts.kind === 'deposit' ? 'e-Wallet' : 'Bank Transfer'],
                    ['Status', 'Completed', OK],
                ]);
    }
    const foot = `<rect x="20" y="596" width="320" height="44" rx="22" fill="${theme.bar}"/>` +
        `<text x="180" y="623" font-size="15" text-anchor="middle" fill="#fff" font-family="sans-serif">Done</text>` +
        `<text x="340" y="668" font-size="10" text-anchor="end" fill="${MUTED}" font-family="sans-serif">原型示意图 · ${esc(opts.fileName)}</text>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="680" viewBox="0 0 360 680">${head}${body}${foot}</svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

return mockReceiptSrc;})();
const SOURCE_BANK_FIRST={"INR":"State Bank of India","USDT":"TronPay","BRL":"Banco do Brasil","VND":"Vietcombank","MYR":"UOB"};
const SOURCE_TENANTS=[{"id":1050,"country":"IN","currency":"INR"},{"id":1048,"country":"IN","currency":"INR"},{"id":1021,"country":"IN","currency":"INR"},{"id":1040,"country":"BR","currency":"BRL"},{"id":1070,"country":"VN","currency":"VND"},{"id":1090,"country":"VN","currency":"VND"},{"id":1052,"country":"BR","currency":"BRL"},{"id":1054,"country":"BR","currency":"BRL"},{"id":1066,"country":"PK","currency":"PKR"},{"id":1068,"country":"VN","currency":"VND"},{"id":1056,"country":"IN","currency":"INR"},{"id":1058,"country":"IN","currency":"INR"},{"id":1045,"country":"ID","currency":"IDR"},{"id":1007,"country":"BD","currency":"BDT"},{"id":1044,"country":"MM","currency":"MMK"},{"id":1046,"country":"MY","currency":"MYR"},{"id":1004,"country":"NG","currency":"NGN"},{"id":1020,"country":"EG","currency":"EGP"},{"id":3032,"country":"PH","currency":"PHP"},{"id":3066,"country":"MX","currency":"MXN"},{"id":3041,"country":"CO","currency":"COP"},{"id":3025,"country":"CL","currency":"CLP"},{"id":1038,"country":"BR","currency":"BRL"},{"id":1042,"country":"BR","currency":"BRL"},{"id":1030,"country":"TH","currency":"THB"},{"id":1036,"country":"VN","currency":"VND"},{"id":1072,"country":"TH","currency":"THB"},{"id":1080,"country":"US","currency":"USD"},{"id":1082,"country":"US","currency":"USD"},{"id":1099,"country":"US","currency":"USD"}];
const CACHE=new Map();
const MANUAL_BUSY=new Set();
function manualAdapter(env){if(typeof env.turnWorkorderToManual==='function')return row=>env.turnWorkorderToManual(row);const list=window.MemberTagWorkorderList;return list&&typeof list.turnToManual==='function'?row=>list.turnToManual(row,env):null;}
const escape=(v)=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const blank=v=>v==null||v===''?'--':String(v);
function date(v){if(v==null||v==='')return '--';if(typeof v==='string'&&!/^\d+$/.test(v))return escape(v);const d=new Date(Number(v));if(!Number.isFinite(+d))return '--';return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(d);}
const money=v=>v==null||v===''?'--':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const same=(a,b)=>String(a==null?'':a)===String(b==null?'':b);
function source(env){const v=env.workorderSource||(window.MemberTagWorkorderList&&(typeof window.MemberTagWorkorderList.getSource==='function'?window.MemberTagWorkorderList.getSource():window.MemberTagWorkorderList.source));return typeof v==='function'?v():v||{};}
function rowsOf(env){if(env.workorderRows)return env.workorderRows;const src=source(env);return (src.rows||[]).map(row=>Array.isArray(row)?Object.fromEntries((src.keys||[]).map((k,i)=>[k,row[i]])):row);}
function tags(mid,tenantId,env){if(!mid||mid==='--')return '--';if(env.renderMemberTags){const v=env.renderMemberTags(mid,tenantId);return v||'--';}const a=env.getMemberTags?env.getMemberTags(mid,tenantId):[];return a.length?a.map(t=>env.chip?env.chip(t):escape(t.name||t)).join(''):'--';}
function status(v){return '<span class="woD-tag woD-tag--'+escape(v)+'">'+escape(STATUS[v]||v||'--')+'</span>';}
function value(label,content,wide){return '<div class="woD-kv'+(wide?' woD-wide':'')+'"><span class="woD-key">'+escape(label)+'</span><div class="woD-value">'+content+'</div></div>';}
function card(title,content){return '<section class="woD-card"><h3>'+escape(title)+'</h3>'+content+'</section>';}
function block(title,content,headExtra){return '<section class="woD-block"><div class="woD-block-head"><h4>'+escape(title)+'</h4>'+(headExtra||'')+'</div>'+content+'</section>';}
function table(headers,rows){return '<div class="woD-table-wrap"><table class="woD-table"><thead><tr>'+headers.map(h=>'<th>'+escape(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
function sourceForm(row,env){const forms=source(env).forms||[];return forms.find(f=>same(f.tenantId,row.tenantId)&&same(f.ticketType,row.ticketType));}
function timeOf(v){return typeof v==='number'?v:new Date(v||0).getTime()||0;}
function fallbackDetail(row,env){
 const seq=Number(String(row.id||'').replace(/\D/g,''))||1,base=timeOf(row.submitTime),type=Number(row.ticketType),arrival=[6,7,25,26].includes(type),withdraw=[7,26].includes(type);
 const tenant=(source(env).tenants||[]).find(t=>same(t.id,row.tenantId))||SOURCE_TENANTS.find(t=>same(t.id,row.tenantId))||{};
 const currency=row.currency||tenant.currency||tenant.supportSysCurrency||null,isIndia=row.isIndiaTenant!=null?row.isIndiaTenant:(tenant.country||tenant.mainCountry)==='IN';
 const form=sourceForm(row,env),bankName=row.bankName||tenant.bankName||SOURCE_BANK_FIRST[currency]||null;
 const attached=Array.isArray(row.attachments)?row.attachments:[],ticketNo=String(row.ticketNo||row.id||''),suffix=ticketNo.slice(-6);
 const defaultItems=arrival?(withdraw?['withdrawOrderNo','withdrawAmount','pdfUpload']:['depositOrderNo','orderAmount','imageUpload']):[10,13,19,20].includes(type)?['usdtAddress','imageUpload']:type===18?['pixType','pixAccount','cpf']:type===4?['userName','text','imageUpload']:['longText','pdfUpload'];
 const items=row.formItems||form&&form.items||defaultItems.map(itemType=>({itemType}));
 function fieldVal(k){
  if(row.fieldValues&&row.fieldValues[k]!=null&&String(row.fieldValues[k]).trim())return String(row.fieldValues[k]);
  if(row.fieldValues)return '';
  if(row.extraValues&&row.extraValues[k])return row.extraValues[k];
  if(k==='userId')return row.memberId||'';if(k==='userName')return row.memberAccount||'';
  if(k==='phoneEmailCode'||k==='verifyCode')return '888888';
  if(k==='imageUpload'){if(!(attached.includes('image')||seq%2===0))return '';let f='IMG_'+suffix+'.jpg';return seq%3===0?f+',IMG_'+suffix+'_2.jpg':f;}
  if(k==='uploadFile'||k==='pdfUpload')return attached.includes('pdf')?'proof_'+suffix+'.pdf':'';
  if(k==='bankCardNo')return '6222'+String(10000000+seq*7919).slice(0,8)+String(seq).padStart(4,'0');
  if(k==='bankName'||k==='bankCardName')return bankName||'';
  if(k==='ifsc')return 'SBIN000'+String(1000+seq).slice(-4);
  if(k==='depositOrderNo'||k==='withdrawOrderNo')return row.orderNo||'';
  if(k==='utr')return row.utr||'';
  if(k==='orderAmount'||k==='withdrawAmount')return row.amount==null?'':money(row.amount);
  if(k==='newPassword')return '******';
  if(k==='longText')return type===15?'我在活动页领取的奖金没有到账，麻烦帮忙查一下。':type===16?'你好，我想咨询一下提现为什么一直在审核中。':'请帮我处理一下，谢谢。';
  if(k==='text')return '会员补充说明：账号是本人注册的。';
  if(k==='usdtAddress')return 'TQ'+String(seq).padStart(4,'0')+'9xW3mK7pLs2vN8bR4cY6dF1gH5jZ';
  if(k==='pixType')return 'CPF';if(k==='pixAccount'||k==='cpf')return String(100+seq).slice(-3)+'.456.789-'+String(seq%100).padStart(2,'0');
  if(k==='linkUrl')return 'https://example.com/help';return '';
 }
 let fields=type===16?[]:items.map(i=>{const k=i.itemType,v=fieldVal(k);return {itemType:k,value:v,kind:k==='imageUpload'||/\.(png|jpe?g|gif|webp)$/i.test(v)?'image':k==='uploadFile'||k==='pdfUpload'?'file':'text',label:i.label||i.names&&i.names.en||''};}).filter(f=>String(f.value).trim());
 fields=fields.filter(f=>f.kind!=='image').concat(fields.filter(f=>f.kind==='image'));
 const firstReplyAt=row.firstReplyAt||null;
 let comments=[];
 if(type===16){
  if(row.fieldValues){if(row.fieldValues.longText)comments=[{id:row.id+'-C1',fromMember:true,senderName:row.memberId,content:String(row.fieldValues.longText),attachmentName:null,time:base,editedAt:null}];}
  else {const agent=row.lockedBy||row.operator||['agent_amy','agent_ben','luna'][seq%3],replied=row.status!=='processing'||!!row._waiting,first=firstReplyAt||(timeOf(row.lockTime)||base)+2*60000;
   let lines=[[true,'你好，我想咨询一下提现为什么一直在审核中。',null],[false,'您好，请提供一下提现订单号，我帮您查询。',null],[true,'订单号在截图里。','screenshot_'+seq+'.jpg'],[false,'已为您查询，订单正在出款中，预计 30 分钟内到账，请耐心等待。',null],[true,'好的，谢谢。',null]];
   if(!replied)lines=lines.filter(x=>x[0]).slice(0,2);
   comments=lines.map((x,i)=>{const t=i===0?base:replied?first+(i-1)*3*60000:base+i*60000;return {id:row.id+'-C'+(i+1),fromMember:x[0],senderName:x[0]?row.memberId:agent,content:x[1],attachmentName:x[2],time:t,editedAt:replied&&i===3?t+60000:null};});
  }
 }
 const historyTickets=type===16&&row.memberId&&row.memberId!=='--'?[1,2].map(n=>{const t=base-(n*3+seq%3)*86400000;return {id:row.id+'-H'+n,ticketName:row.ticketName,time:t,comments:[{id:row.id+'-H'+n+'-1',fromMember:true,senderName:row.memberId,content:n===1?'充值的钱还没到账。':'怎么修改登录密码？',attachmentName:n===1?'deposit_'+seq+'.png':null,time:t,editedAt:null},{id:row.id+'-H'+n+'-2',fromMember:false,senderName:['agent_amy','agent_ben','luna'][(seq+n)%3],content:n===1?'已帮您补单，请刷新余额查看。':'请在「我的 › 安全中心」修改登录密码。',attachmentName:null,time:t+6*60000,editedAt:null}]};}):[];
 let forwardStatus=null,forwardReplies=[];
 if(arrival){const pick=seq%4;if(pick!==3){if(pick===2)forwardStatus='failed';else if(pick===0||base+55*60000>(source(env).sourceTime||Date.now()))forwardStatus='waiting';else{forwardStatus='replied';forwardReplies=[{replyTime:base+30*60000,source:'auto',message:'已收到查询，正在核实订单。',photoName:null},{replyTime:base+55*60000,source:'reply',message:'[图片]订单已成功，请查看回单截图。',photoName:'receipt_'+seq+'.jpg'}];}}}
 let withdrawOrder=null,withdrawOrderInfo=null;
 if(withdraw){const state=[1,2,3,4,5,0][seq%6],usdt=type===26;
  withdrawOrder={state,realityAmount:state===3?(row.amount||0):0,payTypeName:row.thirdPartyName||'--',addTime:base-2*3600000,sysRemark:state===2?'三方返回：收款账户信息有误':state===4?'三方超时，需人工核对':null};
  withdrawOrderInfo={bankName:usdt?'USDT-TRC20':bankName,beneficiaryName:usdt?null:'Member '+row.memberId,accountNumber:usdt?'TQ'+String(seq).padStart(4,'0')+'9xW3mK7pLs2vN8bR4cY6dF1gH5jZ':'00'+String(31000000000+seq*104729).slice(0,11),withdrawalChannel:row.thirdPartyName||null,channelStatus:state,channelOrderNo:state===0?null:'CH'+(row.orderNo?row.orderNo.slice(1):seq),channelMessage:state===2?'Invalid beneficiary account':state===3?'SUCCESS':null};
 }
 const openStatus=['systemProcessing','pending','processing'];
 const memberOpenTickets=rowsOf(env).filter(x=>!same(x.id,row.id)&&same(x.tenantId,row.tenantId)&&same(x.memberId,row.memberId)&&row.memberId&&row.memberId!=='--'&&openStatus.includes(x.status)).sort((a,b)=>timeOf(b.submitTime)-timeOf(a.submitTime)).map(x=>({id:x.id,ticketNo:x.ticketNo,ticketType:x.ticketType,status:x.status,handler:x.status==='processing'?x.lockedBy:null,submitTime:x.submitTime}));
 return {ticket:row,isIndiaTenant:isIndia,currency,fields,thirdChannelName:arrival?row.thirdPartyName:null,forwardStatus,forwardReplies,thirdQueryResult:row.queryResult||null,remarkAttachmentName:row.remarkAttachmentName||null,withdrawOrder,withdrawOrderInfo,comments,historyTickets,memberOpenTickets,quickReplies:form&&form.quickReplies||[],dispatchLogs:row.dispatchLogs||[],firstReplyAt,timerInfo:row.timerInfo||null};
}
function getDerivedDetail(ticket,env){
 const row=Object.assign({},ticket,{memberId:ticket.memberId!=null?String(ticket.memberId):ticket.mid!=null?String(ticket.mid):'--'});
 let provided=typeof env.getTicketDetail==='function'?env.getTicketDetail(ticket):ticket.detail;
 if(provided&&provided.data)provided=provided.data;
 if(provided&&provided.ticket&&(!same(provided.ticket.memberId,row.memberId)||!same(provided.ticket.tenantId,row.tenantId)||!same(provided.ticket.id,row.id)))provided=null;
 const fallback=fallbackDetail(row,env),detail=Object.assign({},fallback,provided||{});
 detail.ticket=row;
 if(provided&&Array.isArray(provided.historyTickets))detail.historyTickets=provided.historyTickets.map(h=>Object.assign({},h,{comments:h.comments&&h.comments.length?h.comments:(provided.historyRecords&&provided.historyRecords[h.id])||(fallback.historyTickets.find(x=>same(x.id,h.id))||{}).comments||[]}));
 ['fields','forwardReplies','comments','historyTickets','memberOpenTickets','quickReplies','dispatchLogs'].forEach(k=>{if(!Array.isArray(detail[k]))detail[k]=fallback[k]||[];});
 CACHE.set(String(row.tenantId)+':'+row.id,detail);return detail;
}
function attachment(name,kind,row,detail,index){
 if(!name)return '';
 const image=kind==='image'||/\.(png|jpe?g|gif|webp)$/i.test(name);
 let src='';if(image)src=receipt({seed:name,kind:[6,25].includes(Number(row.ticketType))?'deposit':[7,26].includes(Number(row.ticketType))?'withdraw':'account',currency:[25,26].includes(Number(row.ticketType))?'USDT':detail.currency||'USD',amount:row.amount==null?null:Number(row.amount),txnLabel:index===0&&row.utr?'UTR':undefined,txnValue:index===0?row.utr:null,time:timeOf(row.submitTime)-5*60000,fileName:name});
 return '<button class="woD-attachment'+(image?' woD-attachment--image':'')+'" data-act="woDAttachment" data-name="'+escape(name)+'" data-kind="'+(image?'image':escape(kind||'file'))+'"'+(src?' data-src="'+escape(src)+'"':'')+'>'+(image?'<img src="'+escape(src)+'" alt="'+escape(name)+'">':'<span class="woD-file-icon">'+(/\.pdf$/i.test(name)?'PDF':/\.(mp4|mov|avi)$/i.test(name)?'视频':'文件')+'</span>')+'<span>'+escape(name)+'</span>'+(!image?'<span class="woD-download">下载</span>':'')+'</button>';
}
function chat(comments,row,d){return '<div class="woD-chat">'+comments.map(c=>'<article class="woD-chat-item '+(c.fromMember?'woD-chat-member':'woD-chat-service')+'"><div class="woD-chat-meta">'+escape(c.fromMember?'会员':'回复')+'　'+escape(c.senderName||'--')+'<time>'+date(c.time)+'</time>'+(!c.fromMember&&c.content?'<button class="woD-link" data-act="woDCopy" data-content="'+escape(c.content)+'">复制</button>':'')+'</div><div class="woD-bubble">'+(c.content?'<p>'+escape(c.content)+'</p>':'')+(c.attachmentName?attachment(c.attachmentName,null,row,d,0):'')+'</div>'+(c.editedAt?'<div class="woD-edited">已编辑　'+date(c.editedAt)+'</div>':'')+'</article>').join('')+'</div>';}
function logText(log){if(log.description||log.text)return escape(log.description||log.text);const self=['designate','transfer'].includes(log.action)&&log.operator===log.to;let key=log.action+(self?'Self':'');if(log.action==='submit')key=!log.operator?'submitGuest':log.notLoggedIn?'submitNotLoggedIn':'submit';let template=LOG.say[key]||LOG.action[log.action]||log.action||'--';return escape(template.replace(/\{(\w+)\}/g,(_,k)=>k==='id'?log.operator||'':log[k]||''));}
function logsHtml(logs){return logs.length?'<div class="woD-timeline">'+logs.map(log=>'<div class="woD-log"><div class="woD-dot"></div><div><div class="woD-log-head"><span class="woD-tag">'+escape(LOG.action[log.action]||log.action||'--')+'</span><span>'+logText(log)+'</span><time>'+date(log.time)+'</time></div>'+(log.reason?'<p class="woD-log-note">'+escape((['reply','customMessage'].includes(log.action)?'内容：':['thirdQuery','forward','autoRun'].includes(log.action)?'结果：':log.action==='finish'?'备注（会员可见）：':'原因：')+log.reason)+'</p>':'')+'</div></div>').join('')+'</div>':'<div class="woD-empty">暂无处理记录</div>';}
function render(ticket,env){
 const d=getDerivedDetail(ticket,env),row=d.ticket,type=Number(row.ticketType),arrival=[6,7,25,26].includes(type),withdraw=[7,26].includes(type),one=type===16;
 const listEdit=ticket._listEdit===true&&row.status==='systemProcessing';
 const showKyc=d.isIndiaTenant||!!env.isAdminSide,ownsUtr=showKyc&&type!==26&&(withdraw||!!row.utr);
 const mid=blank(row.memberId),timer=d.timerInfo||row.timerInfo;
 let info='<div class="woD-info-grid">'+value('工单状态',status(row.status))+value('会员ID',escape(mid));
 info+=value('会员标签','<div class="woD-member-tags">'+tags(row.memberId,row.tenantId,env)+'</div>',true)+value('提交时间',date(row.submitTime))+value('提交IP',escape(blank(row.ip)))+'</div>';
 let handle='<div class="woD-handle">'+value('处理人',escape(row.status==='processing'?blank(row.lockedBy):'--'))+value('派单时间',row.status==='processing'?date(row.lockTime):'--')+value('处理倒计时',escape(timer&&timer.handleText|| (row.status==='processing'&&row.lockTime?'未开始':'--')))+value('派单倒计时',escape(timer&&timer.dispatchText||'--'));
 if(one)handle+=value('首次回复时间',d.firstReplyAt?date(d.firstReplyAt):'未回复');handle+=value('最后操作','<span class="woD-minor">'+(row.operator?escape(row.operator)+(row.operateTime?' · '+date(row.operateTime):''):'--')+'</span>',!one)+'</div>';
 info+=handle;
 let pay='';
 if(arrival){pay+='<div class="woD-info-grid">'+value('三方转发状态',escape({waiting:'待回复',replied:'已回复',failed:'失败'}[d.forwardStatus]||'--'));
  if(showKyc&&[6,25].includes(type))pay+=value('收款账号',escape(blank(row.payeeAccount)));
  if(showKyc)pay+=value('KYC连接 / 验证时间',(row.kycConnected==null?'--':'<span class="woD-tag">'+(row.kycConnected?'已连接':'未连接')+'</span>')+(row.kycVerifyTime?'　'+date(row.kycVerifyTime):''),withdraw);
  pay+='</div>';
 }
 const histHtml=one&&d.historyTickets.length?('<ul class="woD-history">'+d.historyTickets.map((h,i)=>'<li><span>'+escape(h.ticketName||row.ticketName||'--')+'</span><time>'+date(h.time)+'</time><button class="woD-link" data-act="woDHistory" data-index="'+i+'">'+escape(h.id)+'</button></li>').join('')+'</ul>'):'';
 const openHtml=d.memberOpenTickets.length?table(['工单号','工单类型','工单状态','处理人','提交时间'],d.memberOpenTickets.map(t=>['<button class="woD-link" data-act="woDRelated" data-id="'+escape(t.id)+'">'+escape(t.ticketNo)+'</button>',escape(TYPE[t.ticketType]||t.ticketType),status(t.status),escape(blank(t.handler)),date(t.submitTime)])):'';
 const remark='<div class="woD-remark-row"><div class="woD-remark-input"><textarea disabled rows="2" maxlength="1024" placeholder="请输入备注信息，会员可在进度查询看到">'+escape(row.remark||'')+'</textarea><span class="woD-counter">'+String(row.remark||'').length+' / 1024</span></div>'+(d.remarkAttachmentName?attachment(d.remarkAttachmentName,null,row,d,0):'')+'</div>';
 const logExtra=d.dispatchLogs.length>3?'<button class="woD-link" data-act="woDLogs">查看全部（'+d.dispatchLogs.length+'）</button>':'';
 let left=card('工单信息',info)+card('备注（会员可见）',remark);
 if(arrival){const forward=d.forwardReplies.length?d.forwardReplies.map(reply=>'<article class="woD-forward">'+value('回复时间',date(reply.replyTime)+'（'+escape({reply:'回复',custom:'自定义消息',auto:'自动化消息'}[reply.source]||reply.source||'--')+'）')+value('回复结果',escape(String(reply.message||'').replace('[图片]',''))+(reply.photoName?attachment(reply.photoName,'image',row,d,0):''))+'</article>').join(''):'<div class="woD-readonly-text">--</div>';pay=block('支付信息',pay)+block('三方查询结果','<div class="woD-readonly-text">'+escape(d.thirdQueryResult||'--')+'</div>')+block('三方转发查询',forward);}
 const tabs=[['log','处理详情',logsHtml(d.dispatchLogs)]];if(arrival)tabs.push(['third','支付与三方',pay]);if(openHtml)tabs.push(['open','其他未结工单（'+d.memberOpenTickets.length+'）',openHtml]);if(histHtml)tabs.push(['history','历史一对一工单',histHtml]);
 const on=arrival?'third':openHtml?'open':'log';
 left+='<section class="woD-card woD-tabs-card"><div class="woD-tabs">'+tabs.map(t=>'<button type="button" class="woD-tab'+(t[0]===on?' is-active':'')+'" data-act="woDTab" data-v="'+t[0]+'">'+escape(t[1])+'</button>').join('')+'</div>'+tabs.map(t=>'<div class="woD-pane" data-pane="'+t[0]+'"'+(t[0]===on?'':' hidden')+'>'+t[2]+'</div>').join('')+'</section>';
 let right='';
 if(arrival){
  if(ownsUtr&&!withdraw)right+=value('交易号',escape(blank(row.utr)));
  if(d.thirdChannelName)right+=value(withdraw?'出款通道（提交工单时记录）':'三方通道',escape(d.thirdChannelName));
  const order=d.withdrawOrder;if(withdraw&&order){right+=value('提现状态','<span class="woD-tag">'+escape(['待提交','已提交','失败','第三方成功','需要去三方检查','提交三方中'][order.state]||'--')+'</span>')+value('实到金额','<strong class="woD-reality">'+money(order.realityAmount)+'</strong>');
   if(order.payTypeName&&order.payTypeName!==d.thirdChannelName)right+=value('出款通道（三方查单返回）',escape(order.payTypeName));
   if(ownsUtr)right+=value('交易号',escape(row.utr||'-'));
   right+=value('申请时间',date(order.addTime));if(order.sysRemark)right+=value('系统备注',escape(order.sysRemark));
  }
 }
 const fields=d.fields.filter(f=>(f.itemType!=='utr'||showKyc&&!ownsUtr)&&!(ownsUtr&&f.itemType==='text'&&f.value===row.utr));
 right+='<div class="woD-submitted-fields">'+fields.map(f=>value(f.label||ITEM[f.itemType]||f.itemType,f.kind==='image'?'<div class="woD-images">'+String(f.value).split(',').filter(Boolean).map((name,i)=>attachment(name,'image',row,d,i)).join('')+'</div>':f.kind==='file'?attachment(f.value,'file',row,d,0):'<span class="woD-pre">'+escape(f.value)+'</span>')).join('')+'</div>';
 if(one&&d.comments.length)right+=chat(d.comments,row,d);
 if(!right)right='<div class="woD-empty">暂无内容</div>';
 let withdrawInfo='';if(withdraw&&d.withdrawOrderInfo){const x=d.withdrawOrderInfo;withdrawInfo='<section class="woD-withdraw"><h4>提现订单信息</h4>'+table(['字段','内容'],[['银行名称',escape(blank(x.bankName))],['收款人名称',escape(blank(x.beneficiaryName))],['收款账号',escape(blank(x.accountNumber))],['出款通道（商户主站提现单）',escape(blank(x.withdrawalChannel))],['通道状态',escape(x.channelStatus==null?'--':['待提交','已提交','失败','第三方成功','需要去三方检查','提交三方中'][x.channelStatus]||'--')],['通道订单号',escape(blank(x.channelOrderNo))],['通道消息',escape(blank(x.channelMessage))]])+'</section>';}
 const editFoot='<div class="woD-demo woD-edit-footer"><button class="btn woD-turn-manual" data-act="woDTurnManual"'+(!manualAdapter(env)?' disabled title="本地派单适配待接入"':'')+'>转人工</button><button class="btn" data-act="close">取消</button></div>';
 return {title:'工单详情 · '+escape(row.ticketNo||row.id||''),w:1080,body:'<div class="woD-demo"><div class="woD-layout"><div class="woD-left">'+left+'</div><div class="woD-right"><div class="woD-right-scroll">'+right+'</div>'+withdrawInfo+'</div></div></div>',foot:listEdit?editFoot:'<button class="btn" data-act="close">关闭</button>'};
}
function current(env){const m=env.S&&env.S.m?env.S.m():null;return m&&m.ticket?getDerivedDetail(m.ticket,env):m&&m.woDDetail||null;}
function actions(env){return {
 async woDTurnManual(el){const modal=env.S&&env.S.m&&env.S.m(),row=modal&&modal.ticket,adapter=manualAdapter(env);if(!row||row._listEdit!==true||!adapter)return;const key=String(row.tenantId)+':'+row.id;if(MANUAL_BUSY.has(key))return;if(row.status!=='systemProcessing'){env.toast('该工单已不是系统处理中状态');return;}MANUAL_BUSY.add(key);el.disabled=true;try{const reply=await adapter(row);if(!reply||reply.result===false){env.toast(reply&&reply.msg==='notFound'?'工单不存在':reply&&reply.msg==='notSystemProcessing'?'该工单已不是系统处理中状态':reply&&reply.msg||'操作失败');return;}CACHE.delete(key);env.toast('已转人工');env.closeModal();if(env.render)env.render();}catch(error){env.toast('操作失败');}finally{MANUAL_BUSY.delete(key);el.disabled=false;}},
 woDAttachment(el){const src=el.dataset.src;if(src&&/^data:image\//.test(src))env.openModal({kind:'woDImage',name:el.dataset.name,src});else env.toast('原型没有真实文件，仅示意');},
 woDCopy(el){const text=el.dataset.content||'';if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(()=>env.toast('复制成功'),()=>env.toast('复制失败'));else env.toast('复制失败');},
 woDTab(el){const box=el.closest('.woD-tabs-card');if(!box)return;box.querySelectorAll('.woD-tab').forEach(b=>b.classList.toggle('is-active',b===el));box.querySelectorAll('.woD-pane').forEach(p=>{p.hidden=p.dataset.pane!==el.dataset.v;});},
 woDLogs(){const d=current(env);if(d)env.openModal({kind:'woDLogs',woDDetail:d});},
 woDHistory(el){const d=current(env),h=d&&d.historyTickets[Number(el.dataset.index)];if(h)env.openModal({kind:'woDHistory',woDDetail:d,history:h});},
 woDRelated(el){const d=current(env);if(!d)return;const row=rowsOf(env).find(x=>same(x.id,el.dataset.id)&&same(x.tenantId,d.ticket.tenantId)&&same(x.memberId,d.ticket.memberId));if(row&&env.openTicket)env.openTicket(row);else env.toast('该工单不在当前演示数据中');}
};}
function modals(env){return {
 woDImage(){const m=env.S.m();return {title:'图片 · '+escape(m.name||''),w:520,body:'<div class="woD-demo woD-image-preview"><img src="'+escape(m.src)+'" alt="'+escape(m.name||'图片')+'"></div>',foot:'<button class="btn" data-act="close">关闭</button>'};},
 woDLogs(){const d=env.S.m().woDDetail;return {title:'处理详情',w:720,body:'<div class="woD-demo woD-full-logs">'+logsHtml(d.dispatchLogs)+'</div>',foot:'<button class="btn" data-act="close">关闭</button>'};},
 woDHistory(){const m=env.S.m(),d=m.woDDetail,h=m.history;return {title:'历史工单详情 · '+escape(h.id),w:520,body:'<div class="woD-demo">'+chat(h.comments||[],d.ticket,d)+'</div>',foot:'<button class="btn" data-act="close">关闭</button>'};}
};}
window.MemberTagWorkorderDetail={render,actions,modals,getDerivedDetail};
})();
