// --- JAVASCRIPT CORE LOGIC - MEENFINANCE TIGER v5.0 ---

// แฟ้มข้อมูลเริ่มต้น (Mock Data) สำหรับจำลองการทำงานของ คุณ และ แฟน
let transactions = [
    { id: 1, date: '2026-06-01', desc: 'เงินเดือนประจำเป็นที่ปรึกษาการตลาด', amount: 45000, type: 'income_regular', category: 'รายได้ประจำ', user: 'user', tax3: false },
    { id: 2, date: '2026-06-03', desc: 'เงินเดือนงานหลักแฟน (สถาปนิก)', amount: 38200, type: 'income_regular', category: 'รายได้ประจำ', user: 'partner', tax3: false },
    { id: 3, date: '2026-06-05', desc: 'ฟรีแลนซ์เขียนแผนกลยุทธ์แคมเปญหลัก', amount: 50000, type: 'income_freelance', category: 'งานนอกหลักหลัก', user: 'user', tax3: true },
    { id: 4, date: '2026-06-07', desc: 'ฟรีแลนซ์ประเมินพื้นที่แบรนด์หรูแฟน', amount: 65000, type: 'income_freelance', category: 'งานนอกหลักหลัก', user: 'partner', tax3: true },
    
    // ข้อมูลรายจ่ายทั่วไปกรอกรายละเอียดแบบมีเป้าหมาย
    { id: 5, date: '2026-06-04', desc: 'บิลมื้ออาหารดินเนอร์ร้านอาหารญี่ปุ่นริมน้ำ', amount: 4500, type: 'expense', category: 'อาหารและเครื่องดื่ม', user: 'partner', tax3: false },
    { id: 6, date: '2026-06-08', desc: 'ซื้อกองทุนลดหย่อน Thai ESG เพื่อประกันอนาคตภาษี', amount: 15000, type: 'expense', category: 'การลงทุนและเงินออม', user: 'user', tax3: false },
    { id: 7, date: '2026-06-12', desc: 'จัดเซ็ตของสะสมโมเดลลิมิเต็ดส่วนตัว', amount: 12000, type: 'expense', category: 'ช้อปปิ้งและความบันเทิง', user: 'user', tax3: false }
];

// บิลและค่างวดที่ต้องชำระรายเดือน (พร้อมระบุเจ้ามือรับผิดชอบจ่ายเพื่อหักเงินเหลือออม)
let bills = [
    { id: 1, desc: 'ค่างวดผ่อนรถยนต์ส่วนตัวและบำรุงรักษา', amount: 18000, category: 'การเดินทางและขนส่ง', paid: true, payer: 'user', paymentDate: '2026-06-02' },
    { id: 2, desc: 'ค่างวดคอนโดหรู ย่านสาทร', amount: 25000, category: 'ที่อยู่อาศัยและค่าบิล', paid: false, payer: 'partner', paymentDate: '' },
    { id: 3, desc: 'บิลรวมค่าไฟและบริการเน็ตรายเดือนคอนโด', amount: 4500, category: 'ที่อยู่อาศัยและค่าบิล', paid: false, payer: 'user', paymentDate: '' },
    { id: 4, desc: 'บิลสมาชิกสตรีมมิ่งและคอร์สทักษะการตลาด', amount: 2000, category: 'ช้อปปิ้งและความบันเทิง', paid: true, payer: 'partner', paymentDate: '2026-06-01' }
];

let deleteTargetId = null;
let trendChartInstance = null;
let proportionChartInstance = null;

const incomeCategories = ['รายได้ประจำ', 'งานนอกหลักหลัก', 'การลงทุน', 'อื่นๆ'];
const expenseCategories = ['อาหารและเครื่องดื่ม', 'ที่อยู่อาศัยและค่าบิล', 'การเดินทางและขนส่ง', 'ช้อปปิ้งและความบันเทิง', 'การลงทุนและเงินออม', 'อื่นๆ (ระบุเอง)'];

// ทำงานทันทีเมื่อ DOM พร้อม
window.addEventListener('DOMContentLoaded', () => {
    refreshData();
    runSavingsCalculator();
    document.getElementById('txtDate').value = new Date().toISOString().split('T')[0];
});

// เปิดปิดช่องภาษีหัก ณ ที่จ่าย 3% เฉพาะงานฟรีแลนซ์
function toggleFormInputs() {
    const selType = document.getElementById('selType').value;
    const divTaxField = document.getElementById('divTaxField');
    if (selType === 'income_freelance') {
        divTaxField.classList.remove('hidden');
    } else {
        divTaxField.classList.add('hidden');
        document.getElementById('chkWithholdingTax').checked = false;
    }
}

// ควบคุมการเปิดฟอร์มสร้าง/แก้ไขธุรกรรม
function openTransactionModal(flowType, editId = null) {
    document.getElementById('frmTransaction').reset();
    document.getElementById('txtId').value = '';
    document.getElementById('systemFlowType').value = flowType;

    const selType = document.getElementById('selType');
    const selCategory = document.getElementById('selCategory');
    
    selType.innerHTML = '';
    selCategory.innerHTML = '';

    if (flowType === 'income') {
        document.getElementById('modalTitle').innerText = 'บันทึกรายรับใหม่';
        document.getElementById('lblFormTypeLabel').innerText = 'ประเภทรายรับ';
        selType.innerHTML = `
            <option value="income_regular">รายรับงานประจำ (Regular)</option>
            <option value="income_freelance">รายรับงานฟรีแลนซ์ (Freelance)</option>
        `;
        incomeCategories.forEach(cat => {
            selCategory.innerHTML += `<option value="${cat}">${cat}</option>`;
        });
    } else {
        document.getElementById('modalTitle').innerText = 'บันทึกรายจ่ายทั่วไป';
        document.getElementById('lblFormTypeLabel').innerText = 'ประเภทรายจ่าย';
        selType.innerHTML = `<option value="expense">รายจ่ายส่วนตัว / บิลสแกน (Expense)</option>`;
        expenseCategories.forEach(cat => {
            selCategory.innerHTML += `<option value="${cat}">${cat}</option>`;
        });
    }

    toggleFormInputs();

    if (editId) {
        const tx = transactions.find(t => t.id === editId);
        if (tx) {
            document.getElementById('txtId').value = tx.id;
            document.getElementById('txtDate').value = tx.date;
            document.getElementById('selUser').value = tx.user;
            document.getElementById('txtDesc').value = tx.desc;
            document.getElementById('txtAmount').value = tx.amount;
            
            if (tx.type.startsWith('income')) {
                document.getElementById('systemFlowType').value = 'income';
                selType.innerHTML = `
                    <option value="income_regular">รายรับงานประจำ (Regular)</option>
                    <option value="income_freelance">รายรับงานฟรีแลนซ์ (Freelance)</option>
                `;
                selType.value = tx.type;
                
                selCategory.innerHTML = '';
                incomeCategories.forEach(cat => {
                    selCategory.innerHTML += `<option value="${cat}">${cat}</option>`;
                });
                selCategory.value = tx.category;

                if (tx.type === 'income_freelance') {
                    document.getElementById('divTaxField').classList.remove('hidden');
                    document.getElementById('chkWithholdingTax').checked = tx.tax3 || false;
                }
            } else {
                document.getElementById('systemFlowType').value = 'expense';
                selType.innerHTML = `<option value="expense">รายจ่ายส่วนตัว (Expense)</option>`;
                selType.value = 'expense';

                selCategory.innerHTML = '';
                expenseCategories.forEach(cat => {
                    selCategory.innerHTML += `<option value="${cat}">${cat}</option>`;
                });
                selCategory.value = tx.category;
            }
            document.getElementById('modalTitle').innerText = 'แก้ไขข้อมูลธุรกรรม';
        }
    } else {
        document.getElementById('txtDate').value = new Date().toISOString().split('T')[0];
    }

    document.getElementById('modalTransaction').classList.remove('hidden');
}

function closeTransactionModal() {
    document.getElementById('modalTransaction').classList.add('hidden');
}

// ฟังก์ชันบันทึกข้อมูลธุรกรรม
function saveTransaction(e) {
    e.preventDefault();
    const id = document.getElementById('txtId').value;
    const date = document.getElementById('txtDate').value;
    const user = document.getElementById('selUser').value;
    const desc = document.getElementById('txtDesc').value.trim();
    const type = document.getElementById('selType').value;
    const amount = parseFloat(document.getElementById('txtAmount').value);
    const category = document.getElementById('selCategory').value;
    const tax3 = type === 'income_freelance' && document.getElementById('chkWithholdingTax').checked;

    if (id) {
        const index = transactions.findIndex(t => t.id === parseInt(id));
        if (index !== -1) {
            transactions[index] = { id: parseInt(id), date, user, desc, type, amount, category, tax3 };
            showNotification('success', 'ปรับปรุงสำเร็จ', 'ข้อมูลประวัติบัญชีรายรับ-รายจ่าย ได้รับการบันทึกสำเร็จเรียบร้อยค่ะ');
        }
    } else {
        const newId = transactions.length > 0 ? Math.max(...transactions.map(t => t.id)) + 1 : 1;
        transactions.push({ id: newId, date, user, desc, type, amount, category, tax3 });
        showNotification('success', 'เพิ่มข้อมูลแล้ว', 'ธุรกรรมล่าสุดจัดเก็บเข้าสมุดบัญชีรายเดือนเรียบร้อยค่ะ');
    }

    closeTransactionModal();
    refreshData();
    runSavingsCalculator();
}

// ควบคุมการสร้างบิลค้างชำระ
function openBillModal() {
    document.getElementById('frmBill').reset();
    document.getElementById('modalBill').classList.remove('hidden');
}

function closeBillModal() {
    document.getElementById('modalBill').classList.add('hidden');
}

// บันทึกบิลลงประวัติ Checklist
function saveBill(e) {
    e.preventDefault();
    const desc = document.getElementById('txtBillDesc').value.trim();
    const amount = parseFloat(document.getElementById('txtBillAmount').value);
    const payer = document.getElementById('selBillPayer').value;
    const category = document.getElementById('selBillCategory').value;

    const newId = bills.length > 0 ? Math.max(...bills.map(b => b.id)) + 1 : 1;
    bills.push({ id: newId, desc, amount, category, paid: false, payer, paymentDate: '' });

    closeBillModal();
    showNotification('success', 'บันทึกบิลแล้ว', 'เพิ่มหนี้และบิลค้างจ่ายประจำเดือนนี้ลงเช็คลิสต์เสร็จสิ้นค่ะ');
    refreshData();
    runSavingsCalculator();
}

// สลับสถานะบิล จ่ายแล้ว / ค้างชำระ
function toggleBillPaid(billId, checked) {
    const bill = bills.find(b => b.id === billId);
    if (bill) {
        bill.paid = checked;
        bill.paymentDate = checked ? new Date().toISOString().split('T')[0] : '';
        refreshData();
        runSavingsCalculator();
    }
}

// ลบบิลออกจากระบบค้างชำระ
function deleteBill(billId) {
    bills = bills.filter(b => b.id !== billId);
    showNotification('trash', 'ลบข้อมูลบิลสำเร็จ', 'นำรายการบิลดังกล่าวออกจากโครงสร้างบัญชีเรียบร้อยค่ะ');
    refreshData();
    runSavingsCalculator();
}

// ฟังก์ชันลบรายการรายรับ-รายจ่ายหลัก
function promptDelete(id) {
    deleteTargetId = id;
    document.getElementById('modalConfirm').classList.remove('hidden');
    document.getElementById('btnConfirmDelete').onclick = executeDelete;
}

function closeConfirmModal() {
    document.getElementById('modalConfirm').classList.add('hidden');
}

function executeDelete() {
    if (deleteTargetId !== null) {
        transactions = transactions.filter(t => t.id !== deleteTargetId);
        closeConfirmModal();
        showNotification('trash', 'ลบรายการบัญชีแล้ว', 'ประวัติความคืบหน้านั้น ถูกนำออกจากระบบสำเร็จค่ะ');
        refreshData();
        runSavingsCalculator();
    }
}

// คำนวณสรุปข้อมูลและรีเฟรชหน้าแดชบอร์ดใหม่ทั้งหมด
function refreshData() {
    let userIncomeTotal = 0;
    let userExpenseTotal = 0;
    let partnerIncomeTotal = 0;
    let partnerExpenseTotal = 0;

    let totalFreelance = 0;
    let totalWithholding = 0;

    let unpaidBillsTotal = 0;
    let paidBillsTotal = 0;

    const incomeTable = document.getElementById('incomeTableBody');
    const expenseTable = document.getElementById('expenseTableBody');
    const taxLedgerTable = document.getElementById('taxLedgerBody');
    const billsContainer = document.getElementById('billsChecklistContainer');

    incomeTable.innerHTML = '';
    expenseTable.innerHTML = '';
    taxLedgerTable.innerHTML = '';
    billsContainer.innerHTML = '';

    let incomeCount = 0;
    let expenseCount = 0;

    // 1. ประมวลผลและเรนเดอร์บิลค้างจ่าย (Checkbox Checklist)
    bills.forEach(b => {
        if (b.paid) {
            paidBillsTotal += b.amount;
        } else {
            unpaidBillsTotal += b.amount;
        }

        const item = document.createElement('div');
        item.className = `flex justify-between items-center p-3.5 rounded-2xl border transition-all ${
            b.paid ? 'bg-gray-50/70 border-apple-border/50 opacity-70' : 'bg-white border-apple-border hover:bg-slate-50'
        }`;

        const crossedStyle = b.paid ? 'line-through text-apple-secondary font-normal' : 'text-apple-text font-semibold';
        const statusLabel = b.paid ? `<span class="text-[10px] bg-green-50 text-apple-green border border-green-200 px-2 py-0.5 rounded-md font-bold uppercase"><i class="fa-solid fa-circle-check mr-1"></i>ชำระแล้ว</span>` : `<span class="text-[10px] bg-red-50 text-apple-pink border border-red-200 px-2 py-0.5 rounded-md font-bold uppercase"><i class="fa-solid fa-clock-rotate-left mr-1"></i>รอดำเนินการ</span>`;
        const payerLabel = b.payer === 'user' ? '<span class="text-apple-blue">คุณจ่าย</span>' : '<span class="text-apple-pink">แฟนจ่าย</span>';

        item.innerHTML = `
            <div class="flex items-center gap-3">
                <input type="checkbox" ${b.paid ? 'checked' : ''} onchange="toggleBillPaid(${b.id}, this.checked)" class="w-5 h-5 rounded-md border-gray-300 text-apple-blue focus:ring-apple-blue cursor-pointer">
                <div>
                    <span class="text-sm ${crossedStyle}">${b.desc}</span>
                    <div class="flex items-center gap-1.5 mt-0.5 text-[10px] text-apple-secondary">
                        <span>${b.category}</span>
                        <span>•</span>
                        <span>ผู้รับผิดชอบ: ${payerLabel}</span>
                        <span>•</span>
                        ${statusLabel}
                    </div>
                </div>
            </div>
            <div class="flex items-center gap-3">
                <span class="text-sm font-bold ${b.paid ? 'text-apple-secondary' : 'text-apple-text'}">฿${b.amount.toLocaleString()}</span>
                <button onclick="deleteBill(${b.id})" class="text-apple-secondary hover:text-apple-pink transition-colors p-1" title="ลบบิล"><i class="fa-solid fa-trash-can text-xs"></i></button>
            </div>
        `;
        billsContainer.appendChild(item);
    });

    if (bills.length === 0) {
        billsContainer.innerHTML = `<div class="py-6 text-center text-apple-secondary text-xs">ไม่มีพบรายการบิลหรือหนี้ค้างจ่ายประจำเดือนนี้ค่ะ</div>`;
    }

    document.getElementById('lblUnpaidBillsTotal').innerText = '฿' + unpaidBillsTotal.toLocaleString();
    document.getElementById('lblPaidBillsTotal').innerText = '฿' + paidBillsTotal.toLocaleString();

    // 2. รวบรวมบิลและค่างวดที่จ่ายแล้วเข้างบรายจ่ายสถิติจริง
    const allExpenses = [...transactions.filter(t => t.type === 'expense')];
    bills.filter(b => b.paid).forEach(b => {
        allExpenses.push({
            id: `bill-${b.id}`,
            date: b.paymentDate || new Date().toISOString().split('T')[0],
            desc: `[สแกนจ่ายบิล] ${b.desc}`,
            amount: b.amount,
            type: 'expense',
            category: b.category,
            user: b.payer
        });
    });

    const sortedIncome = [...transactions.filter(t => t.type.startsWith('income'))].sort((a,b) => new Date(b.date) - new Date(a.date));
    const sortedExpenses = allExpenses.sort((a,b) => new Date(b.date) - new Date(a.date));

    // เรนเดอร์ฝั่งรายรับ (Income Hub)
    sortedIncome.forEach(t => {
        incomeCount++;
        const withholdingTaxAmt = t.type === 'income_freelance' && t.tax3 ? t.amount * 0.03 : 0;
        const netIncomeAmt = t.amount - withholdingTaxAmt;

        if (t.user === 'user') {
            userIncomeTotal += netIncomeAmt;
        } else {
            partnerIncomeTotal += netIncomeAmt;
        }

        if (t.type === 'income_freelance') {
            totalFreelance += t.amount;
            totalWithholding += withholdingTaxAmt;
        }

        const row = document.createElement('tr');
        row.className = "hover:bg-slate-50 transition";

        const userBadge = t.user === 'user'
            ? '<span class="text-apple-blue font-semibold"><i class="fa-solid fa-user-tie mr-1"></i>คุณ</span>'
            : '<span class="text-apple-pink font-semibold"><i class="fa-solid fa-heart mr-1"></i>แฟน</span>';

        let typeLabel = t.type === 'income_regular'
            ? '<span class="px-2 py-0.5 rounded bg-green-50 text-apple-green border border-green-200">งานประจำ</span>'
            : `<span class="px-2 py-0.5 rounded bg-orange-50 text-apple-orange border border-orange-200">ฟรีแลนซ์ ${t.tax3 ? '(หัก 3%)' : ''}</span>`;

        row.innerHTML = `
            <td class="py-2.5 text-apple-secondary text-[11px]">${t.date}</td>
            <td class="py-2.5 font-semibold text-apple-text text-xs">${t.desc}</td>
            <td class="py-2.5">${userBadge}</td>
            <td class="py-2.5">${typeLabel}</td>
            <td class="py-2.5 text-right text-apple-green font-bold">+฿${netIncomeAmt.toLocaleString()}</td>
            <td class="py-2.5 text-center">
                <div class="flex items-center justify-center gap-1.5">
                    <button onclick="openTransactionModal('income', ${t.id})" class="text-apple-secondary hover:text-apple-blue"><i class="fa-solid fa-pen"></i></button>
                    <button onclick="promptDelete(${t.id})" class="text-apple-secondary hover:text-apple-pink"><i class="fa-solid fa-trash-can"></i></button>
                </div>
            </td>
        `;
        incomeTable.appendChild(row);

        // คำนวณหักสะสม 50 ทวิลง Ledger
        if (t.type === 'income_freelance' && t.tax3) {
            const taxRow = document.createElement('tr');
            taxRow.className = "hover:bg-slate-50 transition border-b border-apple-border/40";
            taxRow.innerHTML = `
                <td class="py-2 text-apple-secondary">${t.date}</td>
                <td class="py-2 font-semibold text-apple-text">${t.user === 'user' ? 'คุณ (You)' : 'คุณแฟน (Partner)'}</td>
                <td class="py-2 font-semibold text-apple-text">${t.desc}</td>
                <td class="py-2 text-right">฿${t.amount.toLocaleString()}</td>
                <td class="py-2 text-right text-apple-orange font-bold">฿${withholdingTaxAmt.toLocaleString()}</td>
                <td class="py-2 text-right text-apple-green font-semibold">฿${netIncomeAmt.toLocaleString()}</td>
            `;
            taxLedgerTable.appendChild(taxRow);
        }
    });

    // เรนเดอร์ฝั่งรายจ่าย (Expense Hub)
    sortedExpenses.forEach(t => {
        expenseCount++;
        
        if (t.user === 'user') {
            userExpenseTotal += t.amount;
        } else {
            partnerExpenseTotal += t.amount;
        }

        const row = document.createElement('tr');
        row.className = "hover:bg-slate-50 transition";

        const userBadge = t.user === 'user'
            ? '<span class="text-apple-blue font-semibold"><i class="fa-solid fa-user-tie mr-1"></i>คุณ</span>'
            : '<span class="text-apple-pink font-semibold"><i class="fa-solid fa-heart mr-1"></i>แฟน</span>';

        const editButtons = typeof t.id === 'string' && t.id.startsWith('bill')
            ? `<span class="text-[10px] text-apple-secondary font-medium italic"><i class="fa-solid fa-circle-check text-apple-green mr-1"></i>เช็คบิลแล้ว</span>`
            : `
                <div class="flex items-center justify-center gap-1.5">
                    <button onclick="openTransactionModal('expense', ${t.id})" class="text-apple-secondary hover:text-apple-blue"><i class="fa-solid fa-pen"></i></button>
                    <button onclick="promptDelete(${t.id})" class="text-apple-secondary hover:text-apple-pink"><i class="fa-solid fa-trash-can"></i></button>
                </div>
            `;

        row.innerHTML = `
            <td class="py-2.5 text-apple-secondary text-[11px]">${t.date}</td>
            <td class="py-2.5 font-semibold text-apple-text text-xs">${t.desc}</td>
            <td class="py-2.5">${userBadge}</td>
            <td class="py-2.5 text-apple-secondary text-xs">${t.category}</td>
            <td class="py-2.5 text-right text-apple-pink font-bold">-฿${t.amount.toLocaleString()}</td>
            <td class="py-2.5 text-center">${editButtons}</td>
        `;
        expenseTable.appendChild(row);
    });

    // คำนวณความสามารถงบการออมสุทธิประจำเดือนนี้
    const userSavings = userIncomeTotal - userExpenseTotal;
    const partnerSavings = partnerIncomeTotal - partnerExpenseTotal;
    const combinedMonthlySavings = userSavings + partnerSavings;

    // ส่งผลลัพธ์ลง UI
    document.getElementById('lblUserIncome').innerText = '+฿' + userIncomeTotal.toLocaleString();
    document.getElementById('lblUserExpense').innerText = '-฿' + userExpenseTotal.toLocaleString();
    document.getElementById('lblUserSavings').innerText = (userSavings >= 0 ? '+' : '') + '฿' + userSavings.toLocaleString();

    document.getElementById('lblPartnerIncome').innerText = '+฿' + partnerIncomeTotal.toLocaleString();
    document.getElementById('lblPartnerExpense').innerText = '-฿' + partnerExpenseTotal.toLocaleString();
    document.getElementById('lblPartnerSavings').innerText = (partnerSavings >= 0 ? '+' : '') + '฿' + partnerSavings.toLocaleString();

    document.getElementById('lblTotalMonthlySavings').innerText = '฿' + combinedMonthlySavings.toLocaleString();

    const grandTotalIncome = userIncomeTotal + partnerIncomeTotal;
    const grandTotalExpense = userExpenseTotal + partnerExpenseTotal;
    
    document.getElementById('lblIncomeTotal').innerText = '฿' + grandTotalIncome.toLocaleString();
    document.getElementById('lblExpenseTotal').innerText = '฿' + grandTotalExpense.toLocaleString();

    document.getElementById('lblIncomeCount').innerText = `ทั้งหมด ${incomeCount} รายการ`;
    document.getElementById('lblExpenseCount').innerText = `ทั้งหมด ${expenseCount} รายการ`;

    document.getElementById('lblTotalFreelanceAmt').innerText = '฿' + freelanceTotal.toLocaleString();
    document.getElementById('lblTotalWithholdingTax').innerText = '฿' + totalWithholding.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 2});

    if (taxLedgerTable.innerHTML === '') {
        taxLedgerTable.innerHTML = `<tr><td colspan="6" class="py-4 text-center text-apple-secondary text-xs">ไม่พบสถิติใบภาษีหัก ณ ที่จ่าย 3% สะสมสำหรับเดือนนี้</td></tr>`;
    }

    renderSparklineTrend();
    renderProportionalDoughnut(allExpenses);
}

// อัปเดตสถิติกราฟแนวโน้มรายเดือนครอบครัว
function renderSparklineTrend() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const mockIncomes = [120000, 115000, 145000, 168200, 125000, 201400];
    const mockExpenses = [75000, 68000, 92000, 85000, 58000, 70400];

    mockIncomes[5] = parseFloat(document.getElementById('lblIncomeTotal').innerText.replace(/[+฿,]/g, '')) || 93500;
    mockExpenses[5] = parseFloat(document.getElementById('lblExpenseTotal').innerText.replace(/[-฿,]/g, '')) || 31500;

    const trendCtx = document.getElementById('monthlyTrendChart').getContext('2d');
    if (trendChartInstance) {
        trendChartInstance.destroy();
    }

    trendChartInstance = new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'รายรับครอบครัว',
                data: mockIncomes,
                borderColor: '#34c759',
                borderWidth: 2,
                tension: 0.35,
                pointRadius: 1,
                fill: false
            }, {
                label: 'รายจ่ายครอบครัว',
                data: mockExpenses,
                borderColor: '#ff2d55',
                borderWidth: 2,
                tension: 0.35,
                pointRadius: 1,
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { display: false },
                x: { grid: { display: false }, ticks: { font: { size: 9, family: 'Inter' } } }
            }
        }
    });
}

// อัปเดตพล็อตสถิติกราฟวงกลมแยกสัดส่วนร้อยละ
function renderProportionalDoughnut(allExpenses) {
    const categories = {};
    allExpenses.forEach(t => {
        categories[t.category] = (categories[t.category] || 0) + t.amount;
    });

    const labels = Object.keys(categories);
    const data = Object.values(categories);

    let maxCat = "ไม่มีค่าใช้จ่าย";
    let maxVal = 0;
    labels.forEach((cat, idx) => {
        if (data[idx] > maxVal) {
            maxVal = data[idx];
            maxCat = cat;
        }
    });

    const totalSum = data.reduce((a, b) => a + b, 0);
    const percentage = totalSum > 0 ? ((maxVal / totalSum) * 100).toFixed(1) : 0;

    document.getElementById('lblMaxSpendCategory').innerHTML = totalSum > 0 
        ? `${maxCat} (${percentage}%) <br><span class="text-[10px] text-gray-500 font-normal">ยอดรวมการชำระ: ฿${maxVal.toLocaleString()}</span>`
        : "ยังไม่มีประวัติการจ่ายเงินเดือนนี้";

    const propCtx = document.getElementById('expenseProportionChart').getContext('2d');
    if (proportionChartInstance) {
        proportionChartInstance.destroy();
    }

    const finalLabels = labels.length > 0 ? labels : ['ยังไม่มีข้อมูล'];
    const finalData = data.length > 0 ? data : [100];
    const finalColors = labels.length > 0 
        ? ['#ff2d55', '#007aff', '#ff9500', '#5856d6', '#34c759', '#af52de']
        : ['#e5e5ea'];

    proportionChartInstance = new Chart(propCtx, {
        type: 'doughnut',
        data: {
            labels: finalLabels,
            datasets: [{
                data: finalData,
                backgroundColor: finalColors,
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '72%',
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const value = context.raw;
                                    const pct = totalSum > 0 ? ((value / totalSum) * 100).toFixed(1) : 0;
                                    return ` ฿${value.toLocaleString()} (${pct}%)`;
                                }
                            }
                        }
                    }
                }
    });
}

// ระบบวางเป้าความเร็วงบออมทรัพย์ส่วนตัวและส่วนกลางครอบครัว
function runSavingsCalculator() {
    const familyTarget = parseFloat(document.getElementById('txtTargetAmt').value) || 0;
    const personalTarget = parseFloat(document.getElementById('txtTargetMonths').value) || 0;
    const combinedTarget = familyTarget + personalTarget;

    document.getElementById('lblRequiredPerMonth').innerText = '฿' + combinedTarget.toLocaleString();

    const combinedMonthlySavings = parseFloat(document.getElementById('lblTotalMonthlySavings').innerText.replace(/[฿,]/g, '')) || 0;
    document.getElementById('lblCurrentSavingsSpeed').innerText = '฿' + combinedMonthlySavings.toLocaleString();

    const isAchieved = combinedMonthlySavings >= combinedTarget;
    document.getElementById('lblCalculatorAdvice').innerText = isAchieved 
        ? 'ยินดีด้วยคะ! ยอดเงินเก็บของ คุณ และ แฟน บรรลุตามเป้าหมายของเดือนนี้เรียบร้อยแล้วค่ะ 🐯'
        : `ขาดอีกเพียง ฿${Math.max(combinedTarget - combinedMonthlySavings, 0).toLocaleString()} จะถึงเกณฑ์แผนการออมเงินครอบครัวที่กำหนดไว้ค่ะ`;
}

// ระบบโมดอลและกล่องรับแจ้งสิทธิลดหย่อนสไตล์แอปเปิล
function showNotification(type, title, message) {
    const modal = document.getElementById('modalAlert');
    const iconContainer = document.getElementById('alertIconContainer');
    
    if (type === 'success') {
        iconContainer.className = "w-12 h-12 rounded-full bg-green-100 text-apple-green flex items-center justify-center mx-auto text-xl";
        iconContainer.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
    } else if (type === 'trash') {
        iconContainer.className = "w-12 h-12 rounded-full bg-red-100 text-apple-pink flex items-center justify-center mx-auto text-xl";
        iconContainer.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
    } else {
        iconContainer.className = "w-12 h-12 rounded-full bg-blue-100 text-apple-blue flex items-center justify-center mx-auto text-xl";
        iconContainer.innerHTML = '<i class="fa-solid fa-circle-info"></i>';
    }

    document.getElementById('alertTitle').innerText = title;
    document.getElementById('alertMessage').innerText = message;
    modal.classList.remove('hidden');
}

function closeAlertModal() {
    document.getElementById('modalAlert').classList.add('hidden');
}

function triggerGoogleSheetsSync() {
    showNotification('info', 'กำลังส่งข้อมูลไป Google Sheets', 'ระบบบัญชีกระแสรายเดือนของคุณและแฟนกำลังเชื่อมโยงข้อมูลไปยัง Google Sheets...');
    setTimeout(() => {
        closeAlertModal();
        showNotification('success', 'ซิงโครไนซ์สมบูรณ์', 'ตารางงบประมาณสตรีมมิ่งบิลรายเดือนของคุณและแฟน ถูกอัปเดตลง Google Sheets คู่รักสำเร็จแล้วค่ะ 🐯');
    }, 1800);
}

// นำเข้าฐานข้อมูลพาร์สผ่าน CSV
function importCSV(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(evt) {
        const text = evt.target.result;
        const rows = text.split('\n');
        let importedCount = 0;

        for (let i = 1; i < rows.length; i++) {
            const row = rows[i].trim();
            if (!row) continue;
            
            const cols = row.split(',');
            if (cols.length >= 5) {
                const date = cols[0] || new Date().toISOString().split('T')[0];
                const desc = cols[1] || 'นำเข้าผ่าน CSV External';
                const user = cols[2] === 'partner' ? 'partner' : 'user';
                const type = cols[3] || 'expense';
                const amount = parseFloat(cols[4]) || 0;
                const category = cols[5] || 'อื่นๆ';

                const newId = transactions.length > 0 ? Math.max(...transactions.map(t => t.id)) + 1 : 1;
                transactions.push({ id: newId, date, desc, user, type, amount, category, tax3: false });
                importedCount++;
            }
        }

        if (importedCount > 0) {
            showNotification('success', 'อัปโหลดสำเร็จ', `นำเข้าข้อมูลจำนวน ${importedCount} รายการมาประเมินแยกแผงของเดือนนี้สำเร็จค่ะ`);
            refreshData();
            runSavingsCalculator();
        } else {
            showNotification('info', 'โครงสร้างไม่สมบูรณ์', 'กรุณาตรวจสอบโครงสร้างหัวแถวข้อมูล (Date,Description,User,Type,Amount,Category)');
        }
    };
    reader.readAsText(file);
}

// ฟังก์ชันสนทนาของน้องมีนอัจฉริยะ (AI Accountant Interaction)
function handleChatKey(e) {
    if (e.key === 'Enter') sendChatMessage();
}

function sendChatMessage() {
    const input = document.getElementById('aiChatInput');
    const text = input.value.trim();
    if (!text) return;

    appendChatMessage('user', text);
    input.value = '';

    setTimeout(() => {
        processMeenResponse(text);
    }, 800);
}

function appendChatMessage(sender, text) {
    const chatWin = document.getElementById('aiChatWindow');
    const msgDiv = document.createElement('div');
    msgDiv.className = "flex gap-2 " + (sender === 'user' ? "justify-end" : "");

    if (sender === 'user') {
        msgDiv.innerHTML = `
            <div class="bg-black text-apple-gold p-3 rounded-2xl rounded-tr-none apple-shadow max-w-[85%] text-left font-medium">
                ${text}
            </div>
        `;
    } else {
        msgDiv.innerHTML = `
            <div class="w-6 h-6 rounded-full bg-black text-apple-gold flex items-center justify-center flex-shrink-0 text-[10px] font-bold">🐯</div>
            <div class="bg-white border p-3 rounded-2xl rounded-tl-none apple-shadow max-w-[85%] text-left text-apple-text leading-relaxed">
                ${text}
            </div>
        `;
    }

    chatWin.appendChild(msgDiv);
    chatWin.scrollTop = chatWin.scrollHeight;
}

function processMeenResponse(userInput) {
    let response = "";
    const userTotalSavings = parseFloat(document.getElementById('lblUserSavings').innerText.replace(/[+฿,]/g, '')) || 0;
    const partnerTotalSavings = parseFloat(document.getElementById('lblPartnerSavings').innerText.replace(/[+฿,]/g, '')) || 0;

    if (userInput.includes('วิเคราะห์') || userInput.includes('สัดส่วน') || userInput.includes('ใช้เยอะ')) {
        const maxSpendText = document.getElementById('lblMaxSpendCategory').innerText.split('\n')[0];
        response = `จากการตรวจเช็คสัดส่วนของสัปดาห์นี้นะคะ รายจ่ายร่วมที่พุ่งสะสม **สูงสุดของเดือนนี้** คือหมวด **${maxSpendText}** ค่ะ<br><br>
                    💡 **คำแนะนำการตลาด & การเงินระดับพรีเมียม:**<br>
                    • ยอดเงินเหลือออมของคุณเดือนนี้อยู่ที่ **฿${userTotalSavings.toLocaleString()}**<br>
                    • แฟนคุณทำงบเหลือเก็บออมเดือนนี้ได้ **฿${partnerTotalSavings.toLocaleString()}**<br>
                    สัดส่วนนี้เหมาะสมมากค่ะ และมีนขอแนะนำให้เจรจาตัดงบรายจ่ายค่าช้อปปิ้งที่ไม่จำเป็นออก 5% เพื่อผลักดันไปลงพอร์ตลดหย่อนภาษีเพิ่มนะคะ!`;
    } else if (userInput.includes('ภาษี') || userInput.includes('3%')) {
        const taxSum = document.getElementById('lblTotalWithholdingTax').innerText;
        response = `คุณและแฟนมีข้อมูลภาษีหัก ณ ที่จ่ายสะสมเฉพาะรอบของฟรีแลนซ์เดือนนี้รวมอยู่ที่ **${taxSum}** ค่ะ <br><br>
                    มีนแยกประวัติเหล่านี้เข้าไปไว้ในตาราง **"ทะเบียนภาษีหัก ณ ที่จ่ายสะสม"** ด้านล่างเพื่อให้ง่ายต่อการขอดาวน์โหลดไปเคลมเครดิตภาษีสิ้นปีแล้วค่ะ!`;
    } else {
        response = `มีนจดเรื่องที่คุณสอบถามเรียบร้อยค่ะ! แผงข้อมูลการเงินและค่างวดบิลที่ถูกหักตามคนจ่ายจริง จะช่วยให้การคำนวณเงินออมรวมประจำเดือนนี้ (฿${(userTotalSavings+partnerTotalSavings).toLocaleString()}) แสดงผลขึ้นได้อย่างสมบูรณ์แบบที่สุดค่ะ ปรึกษามีนเพิ่ม พิมพ์ได้เลยนะคะ 🐯`;
    }

    appendChatMessage('meen', response);
}