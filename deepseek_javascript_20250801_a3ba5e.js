document.addEventListener('DOMContentLoaded', function() {
    // Data awal
    let vouchers = JSON.parse(localStorage.getItem('vouchers')) || [
        { id: 1, name: "Paket 1 Hari", duration: "1 Hari", price: 10000, active: true, codes: [] },
        { id: 2, name: "Paket 3 Hari", duration: "3 Hari", price: 25000, active: true, codes: [] },
        { id: 3, name: "Paket 7 Hari", duration: "7 Hari", price: 50000, active: true, codes: [] },
        { id: 4, name: "Paket 14 Hari", duration: "14 Hari", price: 90000, active: true, codes: [] },
        { id: 5, name: "Paket 30 Hari", duration: "30 Hari", price: 150000, active: true, codes: [] },
        { id: 6, name: "Paket 60 Hari", duration: "60 Hari", price: 280000, active: true, codes: [] },
        { id: 7, name: "Paket 90 Hari", duration: "90 Hari", price: 400000, active: true, codes: [] },
        { id: 8, name: "Paket 180 Hari", duration: "180 Hari", price: 750000, active: true, codes: [] }
    ];

    let adminCredentials = JSON.parse(localStorage.getItem('adminCredentials')) || {
        username: 'admin',
        password: 'admin'
    };

    let salesData = JSON.parse(localStorage.getItem('salesData')) || [];

    // DOM Elements
    const voucherContainer = document.getElementById('voucherContainer');
    const adminLoginBtn = document.getElementById('adminLoginBtn');
    const adminLoginModal = new bootstrap.Modal(document.getElementById('adminLoginModal'));
    const adminLoginForm = document.getElementById('adminLoginForm');
    const adminPanel = document.getElementById('adminPanel');
    const changeCredentialsBtn = document.getElementById('changeCredentialsBtn');
    const changeDurationPriceBtn = document.getElementById('changeDurationPriceBtn');
    const salesReportBtn = document.getElementById('salesReportBtn');
    const manageVoucherBtn = document.getElementById('manageVoucherBtn');
    const salesDataBtn = document.getElementById('salesDataBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const changeCredentialsPanel = document.getElementById('changeCredentialsPanel');
    const changeDurationPricePanel = document.getElementById('changeDurationPricePanel');
    const salesReportPanel = document.getElementById('salesReportPanel');
    const manageVoucherPanel = document.getElementById('manageVoucherPanel');
    const salesDataPanel = document.getElementById('salesDataPanel');
    const purchaseModal = new bootstrap.Modal(document.getElementById('purchaseModal'));
    const purchaseForm = document.getElementById('purchaseForm');
    const reportType = document.getElementById('reportType');
    const datePickerContainer = document.getElementById('datePickerContainer');
    const monthPickerContainer = document.getElementById('monthPickerContainer');

    // Variabel untuk menyimpan data sementara
    let currentVoucherId = null;

    // Fungsi untuk menampilkan voucher cards
    function renderVoucherCards() {
        voucherContainer.innerHTML = '';
        vouchers.filter(v => v.active).forEach(voucher => {
            const card = document.createElement('div');
            card.className = 'col-md-3';
            card.innerHTML = `
                <div class="card voucher-card">
                    <div class="card-header">
                        ${voucher.name}
                    </div>
                    <div class="card-body">
                        <div class="price">Rp ${voucher.price.toLocaleString('id-ID')}</div>
                        <div class="duration">${voucher.duration}</div>
                        <button class="btn btn-buy btn-primary" data-id="${voucher.id}">
                            <i class="fas fa-shopping-cart"></i> Beli Sekarang
                        </button>
                    </div>
                </div>
            `;
            voucherContainer.appendChild(card);
        });

        // Tambahkan event listener untuk tombol beli
        document.querySelectorAll('.btn-buy').forEach(btn => {
            btn.addEventListener('click', function() {
                const voucherId = parseInt(this.getAttribute('data-id'));
                const voucher = vouchers.find(v => v.id === voucherId);
                if (voucher) {
                    currentVoucherId = voucherId;
                    document.getElementById('packageName').value = voucher.name;
                    document.getElementById('packageDuration').value = voucher.duration;
                    document.getElementById('packagePrice').value = `Rp ${voucher.price.toLocaleString('id-ID')}`;
                    purchaseModal.show();
                }
            });
        });
    }

    // Fungsi untuk login admin
    adminLoginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        if (username === adminCredentials.username && password === adminCredentials.password) {
            adminLoginModal.hide();
            adminPanel.classList.remove('hidden');
            document.getElementById('adminLoginForm').reset();
        } else {
            alert('Username atau password salah!');
        }
    });

    // Fungsi untuk logout
    logoutBtn.addEventListener('click', function() {
        adminPanel.classList.add('hidden');
        changeCredentialsPanel.classList.add('hidden');
        changeDurationPricePanel.classList.add('hidden');
        salesReportPanel.classList.add('hidden');
        manageVoucherPanel.classList.add('hidden');
        salesDataPanel.classList.add('hidden');
    });

    // Fungsi untuk menampilkan panel ubah credentials
    changeCredentialsBtn.addEventListener('click', function() {
        adminPanel.classList.add('hidden');
        changeCredentialsPanel.classList.remove('hidden');
        document.getElementById('newUsername').value = adminCredentials.username;
    });

    // Fungsi untuk kembali dari panel ubah credentials
    document.getElementById('backFromCredentialsBtn').addEventListener('click', function() {
        changeCredentialsPanel.classList.add('hidden');
        adminPanel.classList.remove('hidden');
        document.getElementById('changeCredentialsForm').reset();
    });

    // Fungsi untuk menyimpan perubahan credentials
    document.getElementById('changeCredentialsForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const newUsername = document.getElementById('newUsername').value;
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (currentPassword !== adminCredentials.password) {
            alert('Password saat ini salah!');
            return;
        }

        if (newPassword !== confirmPassword) {
            alert('Password baru dan konfirmasi password tidak cocok!');
            return;
        }

        adminCredentials.username = newUsername;
        adminCredentials.password = newPassword;
        localStorage.setItem('adminCredentials', JSON.stringify(adminCredentials));
        alert('Perubahan berhasil disimpan!');
        changeCredentialsPanel.classList.add('hidden');
        adminPanel.classList.remove('hidden');
        document.getElementById('changeCredentialsForm').reset();
    });

    // Fungsi untuk menampilkan panel ubah durasi dan harga
    changeDurationPriceBtn.addEventListener('click', function() {
        adminPanel.classList.add('hidden');
        changeDurationPricePanel.classList.remove('hidden');
        renderDurationPriceTable();
    });

    // Fungsi untuk render tabel durasi dan harga
    function renderDurationPriceTable() {
        const tableBody = document.getElementById('durationPriceTableBody');
        tableBody.innerHTML = '';
        
        vouchers.forEach(voucher => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${voucher.id}</td>
                <td>
                    <div class="form-check form-switch">
                        <input class="form-check-input" type="checkbox" id="active-${voucher.id}" ${voucher.active ? 'checked' : ''}>
                        <label class="form-check-label" for="active-${voucher.id}">${voucher.active ? 'Aktif' : 'Nonaktif'}</label>
                    </div>
                </td>
                <td><input type="text" class="form-control" value="${voucher.name}"></td>
                <td><input type="text" class="form-control" value="${voucher.duration}"></td>
                <td><input type="number" class="form-control" value="${voucher.price}"></td>
            `;
            tableBody.appendChild(row);
        });
    }

    // Fungsi untuk kembali dari panel ubah durasi dan harga
    document.getElementById('backFromDurationPriceBtn').addEventListener('click', function() {
        changeDurationPricePanel.classList.add('hidden');
        adminPanel.classList.remove('hidden');
    });

    // Fungsi untuk menyimpan perubahan durasi dan harga
    document.getElementById('changeDurationPriceForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const rows = document.querySelectorAll('#durationPriceTableBody tr');
        
        rows.forEach((row, index) => {
            const id = index + 1;
            const active = row.querySelector(`#active-${id}`).checked;
            const name = row.querySelector('td:nth-child(3) input').value;
            const duration = row.querySelector('td:nth-child(4) input').value;
            const price = parseInt(row.querySelector('td:nth-child(5) input').value);
            
            vouchers[index] = {
                ...vouchers[index],
                active,
                name,
                duration,
                price
            };
        });
        
        localStorage.setItem('vouchers', JSON.stringify(vouchers));
        renderVoucherCards();
        alert('Perubahan berhasil disimpan!');
        changeDurationPricePanel.classList.add('hidden');
        adminPanel.classList.remove('hidden');
    });

    // Fungsi untuk menampilkan panel laporan penjualan
    salesReportBtn.addEventListener('click', function() {
        adminPanel.classList.add('hidden');
        salesReportPanel.classList.remove('hidden');
        document.getElementById('salesReportTableBody').innerHTML = '<tr><td colspan="4" class="text-center">Pilih jenis laporan dan tanggal/bulan untuk menampilkan data</td></tr>';
    });

    // Fungsi untuk toggle antara date dan month picker
    reportType.addEventListener('change', function() {
        if (this.value === 'daily') {
            datePickerContainer.style.display = 'block';
            monthPickerContainer.style.display = 'none';
        } else {
            datePickerContainer.style.display = 'none';
            monthPickerContainer.style.display = 'block';
        }
    });

    // Fungsi untuk generate laporan penjualan
    document.getElementById('generateReportBtn').addEventListener('click', function() {
        const reportTypeValue = document.getElementById('reportType').value;
        let dateValue, filteredData;
        
        if (reportTypeValue === 'daily') {
            dateValue = document.getElementById('reportDate').value;
            if (!dateValue) {
                alert('Silakan pilih tanggal terlebih dahulu!');
                return;
            }
            
            filteredData = salesData.filter(sale => {
                const saleDate = new Date(sale.timestamp).toISOString().split('T')[0];
                return saleDate === dateValue;
            });
            
            renderSalesReport(filteredData, dateValue);
        } else {
            dateValue = document.getElementById('reportMonth').value;
            if (!dateValue) {
                alert('Silakan pilih bulan terlebih dahulu!');
                return;
            }
            
            const [year, month] = dateValue.split('-');
            filteredData = salesData.filter(sale => {
                const saleDate = new Date(sale.timestamp);
                return saleDate.getFullYear() == year && (saleDate.getMonth() + 1) == month;
            });
            
            // Kelompokkan data per hari
            const dailyData = {};
            filteredData.forEach(sale => {
                const saleDate = new Date(sale.timestamp).toISOString().split('T')[0];
                if (!dailyData[saleDate]) {
                    dailyData[saleDate] = {
                        count: 0,
                        total: 0
                    };
                }
                dailyData[saleDate].count++;
                dailyData[saleDate].total += sale.price;
            });
            
            renderMonthlySalesReport(dailyData, `${month}/${year}`);
        }
    });

    // Fungsi untuk render laporan harian
    function renderSalesReport(data, date) {
        const tableBody = document.getElementById('salesReportTableBody');
        
        if (data.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="4" class="text-center">Tidak ada data penjualan untuk tanggal ini</td></tr>';
            return;
        }
        
        tableBody.innerHTML = '';
        const totalSales = data.reduce((sum, sale) => sum + sale.price, 0);
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>1</td>
            <td>${date}</td>
            <td>${data.length}</td>
            <td>Rp ${totalSales.toLocaleString('id-ID')}</td>
        `;
        tableBody.appendChild(row);
    }

    // Fungsi untuk render laporan bulanan
    function renderMonthlySalesReport(dailyData, monthYear) {
        const tableBody = document.getElementById('salesReportTableBody');
        
        if (Object.keys(dailyData).length === 0) {
            tableBody.innerHTML = '<tr><td colspan="4" class="text-center">Tidak ada data penjualan untuk bulan ini</td></tr>';
            return;
        }
        
        tableBody.innerHTML = '';
        let totalTransactions = 0;
        let totalSales = 0;
        
        Object.entries(dailyData).forEach(([date, data], index) => {
            totalTransactions += data.count;
            totalSales += data.total;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${date}</td>
                <td>${data.count}</td>
                <td>Rp ${data.total.toLocaleString('id-ID')}</td>
            `;
            tableBody.appendChild(row);
        });
        
        // Total bulanan
        const totalRow = document.createElement('tr');
        totalRow.className = 'table-info fw-bold';
        totalRow.innerHTML = `
            <td colspan="2">Total Bulanan (${monthYear})</td>
            <td>${totalTransactions}</td>
            <td>Rp ${totalSales.toLocaleString('id-ID')}</td>
        `;
        tableBody.appendChild(totalRow);
    }

    // Fungsi untuk kembali dari panel laporan penjualan
    document.getElementById('backFromSalesReportBtn').addEventListener('click', function() {
        salesReportPanel.classList.add('hidden');
        adminPanel.classList.remove('hidden');
    });

    // Fungsi untuk menampilkan panel kelola voucher
    manageVoucherBtn.addEventListener('click', function() {
        adminPanel.classList.add('hidden');
        manageVoucherPanel.classList.remove('hidden');
        renderVoucherTable();
    });

    // Fungsi untuk render tabel voucher
    function renderVoucherTable() {
        const tableBody = document.getElementById('voucherTableBody');
        tableBody.innerHTML = '';
        
        // Cari jumlah baris maksimum di antara semua paket
        const maxRows = Math.max(...vouchers.map(v => v.codes.length));
        
        for (let i = 0; i < maxRows; i++) {
            const row = document.createElement('tr');
            for (let j = 0; j < 8; j++) {
                const cell = document.createElement('td');
                const voucher = vouchers[j];
                if (voucher.codes[i]) {
                    cell.textContent = voucher.codes[i];
                } else {
                    cell.innerHTML = '<input type="text" class="form-control form-control-sm">';
                }
                row.appendChild(cell);
            }
            tableBody.appendChild(row);
        }
    }

    // Fungsi untuk memproses paste dari Excel
    document.getElementById('voucherBatch').addEventListener('paste', function(e) {
        e.preventDefault();
        const clipboardData = e.clipboardData || window.clipboardData;
        const pastedData = clipboardData.getData('text');
        
        // Parse data yang dipaste (format tab-delimited)
        const rows = pastedData.split('\n').map(row => row.split('\t'));
        
        // Tambahkan ke tabel
        const tableBody = document.getElementById('voucherTableBody');
        
        rows.forEach(row => {
            const tr = document.createElement('tr');
            for (let i = 0; i < 8; i++) {
                const td = document.createElement('td');
                if (row[i] && row[i].trim() !== '') {
                    td.innerHTML = `<input type="text" class="form-control form-control-sm" value="${row[i].trim()}">`;
                } else {
                    td.innerHTML = '<input type="text" class="form-control form-control-sm">';
                }
                tr.appendChild(td);
            }
            tableBody.appendChild(tr);
        });
    });

    // Fungsi untuk menyimpan voucher
    document.getElementById('manageVoucherForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Reset semua voucher codes
        vouchers.forEach(v => v.codes = []);
        
        // Ambil data dari tabel
        const rows = document.querySelectorAll('#voucherTableBody tr');
        
        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            cells.forEach((cell, index) => {
                const input = cell.querySelector('input');
                if (input && input.value.trim() !== '') {
                    vouchers[index].codes.push(input.value.trim());
                }
            });
        });
        
        localStorage.setItem('vouchers', JSON.stringify(vouchers));
        alert('Voucher berhasil disimpan!');
    });

    // Fungsi untuk kembali dari panel kelola voucher
    document.getElementById('backFromManageVoucherBtn').addEventListener('click', function() {
        manageVoucherPanel.classList.add('hidden');
        adminPanel.classList.remove('hidden');
    });

    // Fungsi untuk menampilkan panel data penjualan
    salesDataBtn.addEventListener('click', function() {
        adminPanel.classList.add('hidden');
        salesDataPanel.classList.remove('hidden');
        renderSalesDataTable();
    });

    // Fungsi untuk render tabel data penjualan
    function renderSalesDataTable(filterDate = null, filterPackage = 'all') {
        const tableBody = document.getElementById('salesDataTableBody');
        tableBody.innerHTML = '';
        
        let filteredData = [...salesData];
        
        if (filterDate) {
            const filterDateStr = new Date(filterDate).toISOString().split('T')[0];
            filteredData = filteredData.filter(sale => {
                const saleDate = new Date(sale.timestamp).toISOString().split('T')[0];
                return saleDate === filterDateStr;
            });
        }
        
        if (filterPackage !== 'all') {
            const packageId = parseInt(filterPackage);
            filteredData = filteredData.filter(sale => sale.voucherId === packageId);
        }
        
        if (filteredData.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" class="text-center">Tidak ada data penjualan</td></tr>';
            return;
        }
        
        filteredData.forEach((sale, index) => {
            const voucher = vouchers.find(v => v.id === sale.voucherId);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${sale.voucherCode}</td>
                <td>${voucher ? voucher.name : 'Paket Tidak Ditemukan'}</td>
                <td>Rp ${sale.price.toLocaleString('id-ID')}</td>
                <td>${sale.whatsapp}</td>
                <td>${new Date(sale.timestamp).toLocaleString('id-ID')}</td>
            `;
            tableBody.appendChild(row);
        });
    }

    // Fungsi untuk filter data penjualan
    document.getElementById('applySalesFilterBtn').addEventListener('click', function() {
        const filterDate = document.getElementById('salesFilterDate').value;
        const filterPackage = document.getElementById('salesFilterPackage').value;
        renderSalesDataTable(filterDate || null, filterPackage);
    });

    // Fungsi untuk kembali dari panel data penjualan
    document.getElementById('backFromSalesDataBtn').addEventListener('click', function() {
        salesDataPanel.classList.add('hidden');
        adminPanel.classList.remove('hidden');
    });

    // Fungsi untuk pembelian voucher
    purchaseForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const whatsapp = document.getElementById('whatsapp').value;
        const voucher = vouchers.find(v => v.id === currentVoucherId);
        
        if (!voucher) {
            alert('Paket tidak ditemukan!');
            return;
        }
        
        if (voucher.codes.length === 0) {
            alert('Stok voucher untuk paket ini habis!');
            return;
        }
        
        // Ambil voucher pertama dari array
        const voucherCode = voucher.codes.shift();
        
        // Simpan data penjualan
        const sale = {
            voucherId: voucher.id,
            voucherCode: voucherCode,
            price: voucher.price,
            whatsapp: whatsapp,
            timestamp: new Date().toISOString()
        };
        
        salesData.push(sale);
        localStorage.setItem('salesData', JSON.stringify(salesData));
        localStorage.setItem('vouchers', JSON.stringify(vouchers));
        
        // Tampilkan voucher ke pengguna
        purchaseModal.hide();
        alert(`Pembelian berhasil!\n\nKode Voucher: ${voucherCode}\nPaket: ${voucher.name}\nHarga: Rp ${voucher.price.toLocaleString('id-ID')}\n\nKode voucher juga telah dikirim ke WhatsApp ${whatsapp}`);
        document.getElementById('purchaseForm').reset();
        
        // Perbarui tampilan voucher cards jika stok habis
        if (voucher.codes.length === 0) {
            renderVoucherCards();
        }
    });

    // Event listener untuk tombol login admin
    adminLoginBtn.addEventListener('click', function() {
        adminLoginModal.show();
    });

    // Inisialisasi
    renderVoucherCards();
    
    // Set tanggal default untuk laporan
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('reportDate').value = today;
    document.getElementById('salesFilterDate').value = today;
    
    const currentMonth = new Date().toISOString().slice(0, 7);
    document.getElementById('reportMonth').value = currentMonth;
});