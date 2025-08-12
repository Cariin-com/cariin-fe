"use client";
import styles from "./dashboard.module.css";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Product {
  id?: string | number;
  name: string;
  desc: string;
  rating: number;
  reviews: number;
  image: string;
  price?: number;
}

const defaultProduct: Product = {
  name: "Produk Default",
  desc: "Deskripsi singkat produk yang menjelaskan fitur utama dan keunggulan produk ini secara singkat.",
  rating: 0,
  reviews: 0,
  image: "https://via.placeholder.com/110x110/2986f5/ffffff?text=Product",
  price: 0
};

const categoryKeywords = {
  electronics: ["laptop", "smartphone", "headphone", "keyboard", "mouse"],
  fashion: ["sepatu", "baju", "tas", "jam tangan", "kacamata"],
  home: ["furniture", "lampu", "karpet", "vas", "bantal"],
  beauty: ["skincare", "makeup", "parfum", "sabun", "shampoo"],
  sports: ["sepatu olahraga", "bola", "raket", "matras", "dumbell"],
  books: ["buku", "novel", "komik", "majalah", "puzzle"]
};

function ProfileDropdown() {
  const [open, setOpen] = useState(false);
  const user = { name: "User" }; // sementara supaya tidak error

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <div className={styles.profileWrap}>
      <button className={styles.profileBtn} onClick={() => setOpen((v) => !v)}>
        <span className={styles.avatar}>{user.name[0]}</span>
        <span className={styles.username}>{user.name}</span>
        <span className={styles.chevron}>▼</span>
      </button>
      {open && (
        <div className={styles.dropdown}>
          <div className={styles.dropdownItem}>{user.name}</div>
          <div
            className={styles.dropdownItem}
            style={{ color: "#e74c3c", cursor: "pointer" }}
            onClick={handleLogout}
          >
            Logout
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const [filter, setFilter] = useState("Semua");
  const [sort, setSort] = useState("Harga (Termurah)");
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentProduct, setCurrentProduct] = useState<Product>(defaultProduct);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const router = useRouter();

  useEffect(() => {
    const savedCategories = localStorage.getItem("userCategories");
    if (savedCategories) {
      setSelectedCategories(JSON.parse(savedCategories));
    }
  }, []);

  useEffect(() => {
    if (selectedCategories.length > 0) {
      const randomCategory =
        selectedCategories[
        Math.floor(Math.random() * selectedCategories.length)
        ];
      const keywords =
        categoryKeywords[randomCategory as keyof typeof categoryKeywords] || [
          "laptop"
        ];
      const randomKeyword = keywords[Math.floor(Math.random() * keywords.length)];
      setSearchQuery(randomKeyword);
      fetchProducts(randomKeyword, 3);
    } else {
      setLoading(false);
    }
  }, [selectedCategories]);

  const fetchProducts = async (query: string, retries = 3, delay = 1000) => {
    if (!query.trim()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `http://localhost:3001/api/product?search_query=${encodeURIComponent(
          query
        )}&max_products=10`
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal mengambil data produk");
      }

      setProducts(data.data || []);
      if (data.data && data.data.length > 0) {
        const product = data.data[0];
        setCurrentProduct({
          name: product.name,
          desc:
            product.description ||
            "Deskripsi singkat produk yang menjelaskan fitur utama dan keunggulan produk ini secara singkat.",
          rating: product.averageRating || 4.8,
          reviews: product.totalReviews || 120,
          image:
            product.images && product.images.length > 0
              ? product.images[0]
              : "https://via.placeholder.com/110x110/2986f5/ffffff?text=Product",
          price: product.price || 0,
          id: product.id
        });
      } else {
        setError("Produk tidak ditemukan.");
        setCurrentProduct(defaultProduct);
      }
    } catch (err: any) {
      if (retries > 0) {
        setTimeout(
          () => fetchProducts(query, retries - 1, delay * 2),
          delay
        );
      } else {
        setError(`Gagal terhubung ke server: ${err.message}`);
        setCurrentProduct(defaultProduct);
      }
    } finally {
      if (retries === 0) setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    fetchProducts(searchQuery);
  };

  const mockPriceList = [
    {
      id: undefined,
      name: "Tokopedia",
      price: 1250000,
      rating: 4.8,
      url: "https://www.tokopedia.com/search?q=laptop",
      icon: "🛒"
    },
    {
      id: undefined,
      name: "Shopee",
      price: 1270000,
      rating: 4.7,
      url: "https://shopee.co.id/search?keyword=laptop",
      icon: "🛍️"
    },
    {
      id: undefined,
      name: "Bukalapak",
      price: 1260000,
      rating: 4.6,
      url: "https://www.bukalapak.com/c/elektronik/laptop",
      icon: "🏬"
    },
    {
      id: undefined,
      name: "Lazada",
      price: 1255000,
      rating: 4.5,
      url: "https://www.lazada.co.id/catalog/?q=laptop",
      icon: "📦"
    }
  ];

  const priceList =
    products.length > 0
      ? products.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price || 1250000,
        rating: p.rating || 4.5,
        url:
          (p as any).src ||
          `https://www.google.com/search?q=${encodeURIComponent(p.name)}`,
        icon: "🛒"
      }))
      : mockPriceList;

  return (
    <div className={styles.bg}>
      <header className={styles.header}>
        <div className={styles.logo}>Cariin</div>
        <form className={styles.searchWrap} onSubmit={handleSearch}>
          <input
            className={styles.search}
            placeholder="Cari produk..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
        <ProfileDropdown />
      </header>

      <main className={styles.main}>
        {loading && <div className={styles.loading}>Mencari produk...</div>}
        {error && <div className={styles.error}>{error}</div>}
        {selectedCategories.length > 0 && (
          <div className={styles.categoryInfo}>
            <span>
              Mencari berdasarkan preferensi: {selectedCategories.join(", ")}
            </span>
          </div>
        )}

        <div className={styles.productCard}>
          <img
            src={currentProduct.image}
            alt="Product"
            className={styles.productImg}
          />
          <div className={styles.productInfo}>
            <h2 className={styles.productName}>{currentProduct.name}</h2>
            <p className={styles.productDesc}>{currentProduct.desc}</p>
            <div className={styles.productMeta}>
              <span className={styles.rating}>
                {currentProduct.rating}⭐ Rating
              </span>
              <span className={styles.reviews}>
                {currentProduct.reviews}+ review
              </span>
            </div>
          </div>
        </div>

        <div className={styles.controls}>
          <div>
            <label>Filter: </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className={styles.select}
            >
              <option>Semua</option>
              <option>Tokopedia</option>
              <option>Shopee</option>
              <option>Bukalapak</option>
              <option>Lazada</option>
            </select>
          </div>
          <div>
            <label>Urutkan: </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className={styles.select}
            >
              <option>Harga (Termurah)</option>
              <option>Harga (Termahal)</option>
              <option>Rating</option>
            </select>
          </div>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>E-Commerce</th>
                <th>Harga</th>
                <th>Rating</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {priceList
                .filter((p) => filter === "Semua" || p.name === filter)
                .sort((a, b) => {
                  if (sort === "Harga (Termurah)") return a.price - b.price;
                  if (sort === "Harga (Termahal)") return b.price - a.price;
                  if (sort === "Rating") return b.rating - a.rating;
                  return 0;
                })
                .map((p, i) => (
                  <tr
                    key={i}
                    onClick={() => router.push(`/product/${p.id ?? encodeURIComponent(p.name)}`)}
                    className="cursor-pointer hover:bg-gray-100"
                  >
                    <td>
                      <span className={styles.ecomIcon}>{p.icon}</span> {p.name}
                    </td>
                    <td className={styles.price}>
                      Rp {p.price.toLocaleString("id-ID")}
                    </td>
                    <td>{p.rating}⭐</td>
                    <td>
                      <a
                        href={p.url}
                        className={styles.buyBtn}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                      >
                        Beli Sekarang
                      </a>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Grid Produk Dipisahkan */}
        {/* 
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-6">
  {products.map((product, index) => (
    <div
      key={product.id ?? index}
      className="bg-white rounded-lg shadow-lg overflow-hidden transform hover:scale-105 transition-transform duration-300 cursor-pointer"
    >
      <img
        src={product.image}
        alt={product.name}
        className="w-full h-48 object-cover"
      />
      <p className="text-gray-700 text-lg font-bold">
        Rp {product.price?.toLocaleString("id-ID")}
      </p>
    </div>
  ))}
</div>
*/}
      </main>

      <footer className={styles.footer}>
        © 2024 Cariin &nbsp; | &nbsp; <a href="#">Tentang</a>
      </footer>
    </div>
  );
}