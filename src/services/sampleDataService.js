export async function fetchSampleCompanyData() {
	const response = await fetch("https://dummyjson.com/products?limit=100");
	if (!response.ok) throw new Error("Failed to fetch sample data");
	const json = await response.json();
	const products = Array.isArray(json.products) ? json.products : [];

	// Category distribution (for pie chart)
	const categoryToCount = new Map();
	for (const p of products) {
		const category = p.category || "Other";
		categoryToCount.set(category, (categoryToCount.get(category) || 0) + 1);
	}
	const categoryLabels = Array.from(categoryToCount.keys());
	const categoryCounts = Array.from(categoryToCount.values());

	// Top 5 products by price (for bar chart)
	const topByPrice = [...products]
		.filter(p => typeof p.price === "number")
		.sort((a, b) => b.price - a.price)
		.slice(0, 5);
	const topPriceLabels = topByPrice.map(p => p.title?.slice(0, 20) || "Product");
	const topPrices = topByPrice.map(p => p.price);

	// Average rating by category (for line chart)
	const categoryAgg = new Map();
	for (const p of products) {
		const category = p.category || "Other";
		const rating = typeof p.rating === "number" ? p.rating : 0;
		if (!categoryAgg.has(category)) categoryAgg.set(category, { sum: 0, n: 0 });
		const agg = categoryAgg.get(category);
		agg.sum += rating;
		agg.n += 1;
	}
	const avgRatingLabels = Array.from(categoryAgg.keys());
	const avgRatingValues = avgRatingLabels.map(cat => {
		const { sum, n } = categoryAgg.get(cat);
		return n ? Number((sum / n).toFixed(2)) : 0;
	});

	// Metrics
	const totalProducts = products.length;
	const avgPrice = products.length
		? Number((products.reduce((s, p) => s + (p.price || 0), 0) / products.length).toFixed(2))
		: 0;
	const avgRating = products.length
		? Number((products.reduce((s, p) => s + (p.rating || 0), 0) / products.length).toFixed(2))
		: 0;

	return {
		categoryLabels,
		categoryCounts,
		topPriceLabels,
		topPrices,
		avgRatingLabels,
		avgRatingValues,
		metrics: { totalProducts, avgPrice, avgRating }
	};
}

const COMPANY_INDEX = {
	Amazon: 0,
	Flipkart: 1,
	Meesho: 2,
	Alibaba: 3,
};

function buildDatasetFromProducts(products) {
	// Category distribution (for pie chart)
	const categoryToCount = new Map();
	const categoryToPrice = new Map();
	for (const p of products) {
		const category = p.category || "Other";
		const price = typeof p.price === "number" ? p.price : 0;
		categoryToCount.set(category, (categoryToCount.get(category) || 0) + 1);
		categoryToPrice.set(category, (categoryToPrice.get(category) || 0) + price);
	}
	const categoryLabels = Array.from(categoryToCount.keys());
	const categoryCounts = Array.from(categoryToCount.values());
	const categoryPriceLabels = Array.from(categoryToPrice.keys());
	const categoryPriceSums = Array.from(categoryToPrice.values());

	// Top 5 products by price (for bar chart)
	const topByPrice = [...products]
		.filter(p => typeof p.price === "number")
		.sort((a, b) => b.price - a.price)
		.slice(0, 5);
	const topPriceLabels = topByPrice.map(p => p.title?.slice(0, 20) || "Product");
	const topPrices = topByPrice.map(p => p.price);

	// Average rating by category (for line chart)
	const categoryAgg = new Map();
	for (const p of products) {
		const category = p.category || "Other";
		const rating = typeof p.rating === "number" ? p.rating : 0;
		if (!categoryAgg.has(category)) categoryAgg.set(category, { sum: 0, n: 0 });
		const agg = categoryAgg.get(category);
		agg.sum += rating;
		agg.n += 1;
	}
	const avgRatingLabels = Array.from(categoryAgg.keys());
	const avgRatingValues = avgRatingLabels.map(cat => {
		const { sum, n } = categoryAgg.get(cat);
		return n ? Number((sum / n).toFixed(2)) : 0;
	});

	// Metrics
	const totalProducts = products.length;
	const avgPrice = products.length
		? Number((products.reduce((s, p) => s + (p.price || 0), 0) / products.length).toFixed(2))
		: 0;
	const avgRating = products.length
		? Number((products.reduce((s, p) => s + (p.rating || 0), 0) / products.length).toFixed(2))
		: 0;

	return {
		categoryLabels,
		categoryCounts,
		categoryPriceLabels,
		categoryPriceSums,
		topPriceLabels,
		topPrices,
		avgRatingLabels,
		avgRatingValues,
		metrics: { totalProducts, avgPrice, avgRating }
	};
}

export async function fetchCompanyDataset(company) {
	const response = await fetch("https://dummyjson.com/products?limit=100");
	if (!response.ok) throw new Error("Failed to fetch sample data");
	const json = await response.json();
	const products = Array.isArray(json.products) ? json.products : [];
	const idx = COMPANY_INDEX[company] ?? 0;
	// Deterministically segment the dataset by product id mod 4
	const filtered = products.filter(p => ((p.id || 0) % 4) === idx);
	return buildDatasetFromProducts(filtered.length ? filtered : products);
}

const COMPANY_INFO = {
	Amazon: {
		name: "Amazon",
		description:
			"Amazon is a multinational technology company focusing on e‑commerce, cloud computing (AWS), digital streaming, and AI. It operates one of the world’s largest product catalogs and logistics networks.",
		website: "https://www.amazon.com"
	},
	Flipkart: {
		name: "Flipkart",
		description:
			"Flipkart is a leading Indian e‑commerce platform offering a wide range of products across electronics, fashion, home, and more, known for large-scale festive sales and logistics reach.",
		website: "https://www.flipkart.com"
	},
	Meesho: {
		name: "Meesho",
		description:
			"Meesho is an Indian social commerce platform enabling small businesses and individuals to start online stores via social channels, with a focus on value products and affordability.",
		website: "https://www.meesho.com"
	},
	Alibaba: {
		name: "Alibaba",
		description:
			"Alibaba Group is a Chinese multinational specializing in e‑commerce, retail, Internet, and technology, operating marketplaces like Alibaba.com, Taobao, and Tmall.",
		website: "https://www.alibaba.com"
	}
};

export function getCompanyInfo(company) {
	return COMPANY_INFO[company] || {
		name: company || "Company",
		description: "",
		website: ""
	};
}


