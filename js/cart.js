// =====================================================
// ARNOKIDS CART
// SUPABASE VERSION
// =====================================================


// =====================================================
// BADGE
// =====================================================

async function updateCartBadge(){

    const total =
        await getCartCount();


    document
        .querySelectorAll(
            "#cart-count,#bottom-cart-count"
        )
        .forEach(badge => {

            badge.textContent = total;

            badge.style.display =
                total > 0
                    ? "flex"
                    : "none";


            badge.classList.remove(
                "cart-bounce"
            );

            void badge.offsetWidth;

            if(total > 0){

                badge.classList.add(
                    "cart-bounce"
                );

            }

        });

}


// =====================================================
// ADD CART DARI CARD
// =====================================================

async function addCart(
    index,
    qty = 1
){

    const {
        data: { session }
    } =
        await supabaseClient
            .auth
            .getSession();


    if(!session){

        window.location.href =
            "login.html";

        return;

    }


    const p =
        products[index];


    if(!p){

        console.error(
            "Produk tidak ditemukan."
        );

        return;

    }


    const success =
        await addToCart(
            p.id,
            qty
        );


    if(!success){

        showToast(
            "Gagal menambahkan produk"
        );

        return;

    }


    await updateCartBadge();


    const img =
        document.querySelectorAll(
            ".card img"
        )[index];


    if(
        typeof flyToCart ===
        "function"
    ){

        flyToCart(img);

    }


    showToast(
        "Produk berhasil ditambahkan"
    );

}


// =====================================================
// UBAH JUMLAH
// =====================================================

async function changeQty(
    cartId,
    step,
    currentQuantity
){

    const newQuantity =
        Number(currentQuantity) +
        Number(step);


    const success =
        await updateCartQuantity(
            cartId,
            newQuantity
        );


    if(!success){

        showToast(
            "Gagal mengubah jumlah"
        );

        return;

    }


    await updateCartBadge();


    if(
        typeof renderCart ===
        "function"
    ){

        await renderCart();

    }

}


// =====================================================
// HAPUS ITEM
// =====================================================

async function removeCart(
    cartId
){

    const success =
        await removeFromCart(
            cartId
        );


    if(!success){

        showToast(
            "Gagal menghapus produk"
        );

        return;

    }


    await updateCartBadge();


    if(
        typeof renderCart ===
        "function"
    ){

        await renderCart();

    }

}


// =====================================================
// KOSONGKAN CART
// =====================================================

async function clearCart(){

    const success =
        await clearCartDatabase();


    if(!success){

        showToast(
            "Gagal mengosongkan keranjang"
        );

        return;

    }


    await updateCartBadge();


    if(
        typeof renderCart ===
        "function"
    ){

        await renderCart();

    }


    showToast(
        "Keranjang dikosongkan"
    );

}


// =====================================================
// BUKA CART
// =====================================================

async function toggleCart(){

    const {
        data: { session }
    } =
        await supabaseClient
            .auth
            .getSession();


    if(!session){

        window.location.href =
            "login.html";

        return;

    }


    window.location.href =
        "cart.html";

}


// =====================================================
// FLY TO CART
// =====================================================

function flyToCart(img){

    let cartIcon;


    if(window.innerWidth <= 768){

        cartIcon =
            document.querySelector(
                ".bottom-cart"
            );

    }else{

        cartIcon =
            document.querySelector(
                ".desktop-cart"
            );

    }


    if(!cartIcon || !img)
        return;


    const start =
        img.getBoundingClientRect();


    const end =
        cartIcon.getBoundingClientRect();


    const clone =
        img.cloneNode(true);


    clone.className =
        "fly-image";


    clone.style.left =
        start.left + "px";

    clone.style.top =
        start.top + "px";

    clone.style.width =
        start.width + "px";

    clone.style.height =
        start.height + "px";


    document.body.appendChild(
        clone
    );


    requestAnimationFrame(() => {

        clone.style.left =
            end.left + "px";

        clone.style.top =
            end.top + "px";

        clone.style.width =
            "25px";

        clone.style.height =
            "25px";

        clone.style.opacity =
            ".2";

    });


    clone.addEventListener(
        "transitionend",
        () => {

            clone.remove();

            cartIcon.classList.remove(
                "cart-pop"
            );

            void cartIcon.offsetWidth;

            cartIcon.classList.add(
                "cart-pop"
            );

        }
    );

}


// =====================================================
// TOAST
// =====================================================

function showToast(text){

    const toast =
        document.getElementById(
            "toast"
        );

    const toastText =
        document.getElementById(
            "toastText"
        );


    if(!toast)
        return;


    toastText.textContent =
        text;


    toast.classList.add(
        "show"
    );


    setTimeout(() => {

        toast.classList.remove(
            "show"
        );

    }, 2000);

}


// =====================================================
// INIT BADGE
// =====================================================

document.addEventListener(
    "DOMContentLoaded",
    async function(){

        await updateCartBadge();

    }
);