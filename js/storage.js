// =====================================================
// ARNOKIDS - CART STORAGE SUPABASE
// =====================================================

// =====================================================
// USER AKTIF
// =====================================================

async function getCurrentUser() {

    const {
        data: { user },
        error
    } = await supabaseClient.auth.getUser();

    if (error) {
        console.error("Gagal mendapatkan user:", error);
        return null;
    }

    return user || null;
}


// =====================================================
// AMBIL CART USER
// =====================================================

async function getCart() {

    const user = await getCurrentUser();

    if (!user) {
        return [];
    }

    // Ambil isi cart milik user
    const {
        data: cartData,
        error: cartError
    } = await supabaseClient
        .from("cart")
        .select(`
            id,
            user_id,
            product_id,
            quantity,
            created_at,
            updated_at
        `)
        .eq("user_id", user.id)
        .order("created_at", {
            ascending: true
        });

    if (cartError) {

        console.error(
            "Gagal mengambil cart:",
            cartError
        );

        return [];
    }

    if (!cartData || cartData.length === 0) {
        return [];
    }


    // Ambil semua ID produk
    const productIds = cartData.map(
        item => item.product_id
    );


    // Ambil data produk dari tabel products
    const {
        data: productsData,
        error: productsError
    } = await supabaseClient
        .from("products")
        .select(`
            id,
            nama,
            harga,
            gambar,
            deskripsi
        `)
        .in("id", productIds);


    if (productsError) {

        console.error(
            "Gagal mengambil produk:",
            productsError
        );

        return [];
    }


    // Gabungkan cart + produk
    return cartData.map(item => {

        const product =
            productsData.find(
                p => p.id === item.product_id
            );


        return {

            id: item.id,

            user_id: item.user_id,

            product_id: item.product_id,

            nama: product
                ? product.nama
                : "Produk tidak ditemukan",

            hargaLusin: product
                ? Number(product.harga || 0)
                : 0,

            gambar: product
                ? product.gambar
                : "",

            deskripsi: product
                ? product.deskripsi
                : "",

            jumlah: Number(
                item.quantity || 1
            )

        };

    });

}

// =====================================================
// TAMBAH PRODUK KE CART
// =====================================================

async function addToCart(productId, quantity = 1) {

    const user = await getCurrentUser();

    if (!user) {

        window.location.href = "login.html";

        return false;
    }


    // Cek apakah produk sudah ada
    const {
        data: existing,
        error: findError
    } = await supabaseClient
        .from("cart")
        .select("id, quantity")
        .eq("user_id", user.id)
        .eq("product_id", productId)
        .maybeSingle();


    if (findError) {

        console.error(
            "Gagal mengecek cart:",
            findError
        );

        return false;
    }


    // Kalau sudah ada
    if (existing) {

        const newQuantity =
            Number(existing.quantity || 0) +
            Number(quantity);


        const {
            error
        } = await supabaseClient
            .from("cart")
            .update({

                quantity: newQuantity,

                updated_at: new Date().toISOString()

            })
            .eq("id", existing.id);


        if (error) {

            console.error(
                "Gagal update cart:",
                error
            );

            return false;
        }

    }

    // Kalau belum ada
    else {

        const {
            error
        } = await supabaseClient
            .from("cart")
            .insert({

                user_id: user.id,

                product_id: productId,

                quantity: Number(quantity),

                updated_at: new Date().toISOString()

            });


        if (error) {

            console.error(
                "Gagal menambahkan cart:",
                error
            );

            return false;
        }
    }


    return true;
}


// =====================================================
// UBAH JUMLAH
// =====================================================

async function updateCartQuantity(
    cartId,
    quantity
) {

    quantity = Number(quantity);


    // Kalau jumlah 0, hapus
    if (quantity <= 0) {

        return removeFromCart(cartId);

    }


    const {
        error
    } = await supabaseClient
        .from("cart")
        .update({

            quantity: quantity,

            updated_at:
                new Date().toISOString()

        })
        .eq("id", cartId);


    if (error) {

        console.error(
            "Gagal mengubah jumlah:",
            error
        );

        return false;
    }


    return true;
}


// =====================================================
// HAPUS ITEM
// =====================================================

async function removeFromCart(cartId) {

    const {
        error
    } = await supabaseClient
        .from("cart")
        .delete()
        .eq("id", cartId);


    if (error) {

        console.error(
            "Gagal menghapus cart:",
            error
        );

        return false;
    }


    return true;
}


// =====================================================
// KOSONGKAN CART
// =====================================================

async function clearCartDatabase() {

    const user = await getCurrentUser();

    if (!user) {
        return false;
    }


    const {
        error
    } = await supabaseClient
        .from("cart")
        .delete()
        .eq("user_id", user.id);


    if (error) {

        console.error(
            "Gagal mengosongkan cart:",
            error
        );

        return false;
    }


    return true;
}


// =====================================================
// JUMLAH PRODUK DI CART
// =====================================================

async function getCartCount() {

    const cart = await getCart();

    return cart.length;
}