const crypto = require("crypto");

// ============================
//      ÖZEL EXCEPTION SINIFI
// ============================
class KuantumCokusuException extends Error {
    constructor(nesne_id) {
        super(`KUANTUM ÇÖKÜŞÜ: Nesne ${nesne_id} patladı!`);
    }
}

// ============================
//      INTERFACE BENZERİ
// ============================
class IKritik {
    acil_durum_sogutmasi() {
        throw new Error("acil_durum_sogutmasi() implement edilmemiş!");
    }
}

// ============================
//      ABSTRACT ANA SINIF
// ============================
class KuantumNesnesi {

    constructor(id, stabilite, tehlike_seviyesi) {
        if (this.constructor === KuantumNesnesi)
            throw new Error("Abstract sınıf başlatılamaz!");

        this._id = id;
        this.stabilite = stabilite;
        this.tehlike_seviyesi = tehlike_seviyesi;
    }

    get id() {
        return this._id;
    }

    get stabilite() {
        return this._stabilite;
    }

    set stabilite(value) {
        if (value < 0) this._stabilite = 0;
        else if (value > 100) this._stabilite = 100;
        else this._stabilite = value;
    }

    get tehlike_seviyesi() {
        return this._tehlike;
    }

    set tehlike_seviyesi(value) {
        if (value < 1) this._tehlike = 1;
        else if (value > 10) this._tehlike = 10;
        else this._tehlike = value;
    }

    analiz_et() {
        throw new Error("analiz_et() soyut metodudur!");
    }

    durum_bilgisi() {
        return `ID: ${this.id} | Stabilite: ${this.stabilite}% | Tehlike: ${this.tehlike_seviyesi}`;
    }

    reduce_stability(amount) {
        this.stabilite -= amount;
        console.log(`-> ${this.id} stabilitesi -${amount} düştü (Yeni: ${this.stabilite})`);

        if (this.stabilite <= 0)
            throw new KuantumCokusuException(this.id);
    }

    increase_stability(amount) {
        let eski = this.stabilite;
        this.stabilite += amount;
        console.log(`-> ${this.id} stabilitesi +${(this.stabilite - eski)} arttı (Yeni: ${this.stabilite})`);
    }
}

// ============================
//      SOMUT SINIFLAR
// ============================

class VeriPaketi extends KuantumNesnesi {
    constructor(id, stabilite) {
        super(id, stabilite, 1);
    }

    analiz_et() {
        console.log("Veri içeriği okundu.");
        this.reduce_stability(5);
    }
}

class KaranlikMadde extends KuantumNesnesi {
    constructor(id, stabilite) {
        super(id, stabilite, 8);
    }

    analiz_et() {
        console.log("Karanlık madde analizi yapılıyor...");
        this.reduce_stability(15);
    }

    acil_durum_sogutmasi() {
        console.log(`Acil soğutma uygulanıyor (${this.id})`);
        this.increase_stability(50);
    }
}

class AntiMadde extends KuantumNesnesi {
    constructor(id, stabilite) {
        super(id, stabilite, 10);
    }

    analiz_et() {
        console.log("Evrenin dokusu titriyor...");
        this.reduce_stability(25);
    }

    acil_durum_sogutmasi() {
        console.log(`Acil soğutma uygulanıyor (${this.id})`);
        this.increase_stability(50);
    }
}

// ============================
//      YARDIMCI FONKSİYONLAR
// ============================

function rastgele_nesne_uret() {
    const tur = Math.floor(Math.random() * 3);
    const id = crypto.randomBytes(3).toString("hex").toUpperCase();
    const stabilite = Math.floor(Math.random() * 70) + 30;

    if (tur === 0) return new VeriPaketi("VP-" + id, stabilite);
    if (tur === 1) return new KaranlikMadde("KM-" + id, stabilite);
    return new AntiMadde("AM-" + id, stabilite);
}

function bul(envanter, id) {
    return envanter.find(n => n.id.toLowerCase() === id.toLowerCase()) || null;
}

// ============================
//      ANA PROGRAM
// ============================

const readline = require("readline").createInterface({
    input: process.stdin,
    output: process.stdout
});

function soru(s) {
    return new Promise(resolve => readline.question(s, resolve));
}

async function main() {
    let envanter = [];

    console.log("=== KUANTUM KAOS YÖNETİM SİSTEMİ - JAVASCRIPT ===");

    try {
        while (true) {
            console.log("\n1. Yeni Nesne Ekle");
            console.log("2. Envanteri Listele");
            console.log("3. Nesneyi Analiz Et");
            console.log("4. Acil Soğutma Uygula");
            console.log("5. Çıkış");

            let secim = await soru("Seçiminiz: ");

            if (secim === "1") {
                let yeni = rastgele_nesne_uret();
                envanter.push(yeni);
                console.log("Yeni Nesne Eklendi:", yeni.durum_bilgisi());
            }

            else if (secim === "2") {
                if (envanter.length === 0) console.log("Envanter boş!");
                else {
                    console.log("=== ENVANTER ===");
                    envanter.forEach(n => console.log(n.durum_bilgisi()));
                }
            }

            else if (secim === "3") {
                let id = await soru("Analiz edilecek ID: ");
                let hedef = bul(envanter, id);

                if (hedef) hedef.analiz_et();
                else console.log("ID bulunamadı!");
            }

            else if (secim === "4") {
                let id = await soru("Soğutulacak ID: ");
                let hedef = bul(envanter, id);

                if (!hedef) console.log("ID bulunamadı!");
                else if (typeof hedef.acil_durum_sogutmasi === "function")
                    hedef.acil_durum_sogutmasi();
                else
                    console.log("Bu nesne soğutulamaz!");
            }

            else if (secim === "5") {
                console.log("Güvenli çıkış yapılıyor...");
                break;
            }

            else console.log("Geçersiz seçim!");
        }
    }
    catch (e) {
        if (e instanceof KuantumCokusuException) {
            console.log("\n=====================================");
            console.log("SİSTEM ÇÖKTÜ! TAHLİYE BAŞLATILIYOR...");
            console.log(e.message);
            console.log("=====================================");
        }
    }

    readline.close();
}

main();
