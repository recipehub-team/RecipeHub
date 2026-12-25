/* ============================================================
   RecipeHub - Recipe Details Page Logic (recipe-detail.js)
   Supports live Supabase backend when configured, and a complete
   standalone recipe catalog when opened directly without backend.
   ============================================================ */

(function () {
    const LOCAL_RECIPES = [
        {
            id: "cambodian-fish-amok",
            title: "Cambodian Fish Amok",
            category: "Khmer",
            difficulty: "Medium",
            is_featured: true,
            prep_time: 20,
            cook_time: 20,
            servings: 4,
            likes: 128,
            image_url: "./images/dish-amok.jpg",
            image_alt: "Cambodian Fish Amok served in a banana leaf bowl",
            description:
                "Cambodia's beloved national dish: tender white fish gently steamed in a silky coconut curry custard perfumed with lemongrass, kaffir lime leaf, galangal, turmeric, and homemade kroeung paste.",
            tags: ["Gluten-Free", "Dairy-Free", "Steamed", "Traditional"],
            nutrition: {
                calories: "340 kcal",
                protein: "28 g",
                carbs: "11 g",
                fat: "21 g",
            },
            author: {
                name: "Sokha Chan",
                avatar: "./images/User.png",
                cuisine: "Khmer Home Cooking",
                date: "December 10, 2026",
                note: "My grandmother's weekend recipe — steaming slowly keeps the custard feather-light.",
            },
            ingredients: [
                { qty: 500, unit: "g", item: "white fish fillets (catfish, cod, or tilapia)", note: "cut into 2 cm cubes" },
                { qty: 400, unit: "ml", item: "full-fat coconut milk", note: "reserve 3 tbsp for topping" },
                { qty: 2, unit: "tbsp", item: "yellow kroeung paste", note: "lemongrass, galangal, turmeric, garlic" },
                { qty: 1, unit: "tbsp", item: "fish sauce", note: "adjust to taste" },
                { qty: 1, unit: "tbsp", item: "palm sugar or brown sugar", note: "" },
                { qty: 2, unit: "large", item: "eggs", note: "lightly beaten" },
                { qty: 4, unit: "", item: "kaffir lime leaves", note: "very finely julienned" },
                { qty: 1, unit: "cup", item: "young spinach or noni leaves", note: "roughly torn" },
                { qty: 1, unit: "", item: "mild red chili", note: "thinly sliced for garnish" },
                { qty: 0.5, unit: "tsp", item: "salt", note: "" },
                { qty: 4, unit: "", item: "banana leaf bowls or oven-safe ramekins", note: "for steaming" },
            ],
            steps: [
                {
                    title: "Prepare the Fish & Leaves",
                    text: "Pat the fish fillets dry with paper towels and cut into even bite-size cubes so they cook uniformly. Wash the spinach or noni leaves and line the bottom of each banana leaf bowl or ramekin.",
                    meta: "⏱ 8 mins",
                },
                {
                    title: "Build the Coconut Curry Base",
                    text: "In a large mixing bowl, whisk the kroeung paste with coconut milk (set aside 3 tbsp of thick cream for garnish) until smooth and golden. Stir in fish sauce, palm sugar, salt, and beaten eggs.",
                    meta: "💡 Whisk until silky",
                },
                {
                    title: "Fold in the Fish",
                    text: "Gently fold the fish cubes and half of the finely sliced kaffir lime leaves into the custard mixture. Let sit for 5 minutes so the fish absorbs the aromatic herbs.",
                    meta: "⏱ 5 mins rest",
                },
                {
                    title: "Fill the Bowls",
                    text: "Divide the fish and curry custard evenly among the lined banana leaf bowls or ramekins, filling them about three-quarters full to leave room for the custard to puff slightly.",
                    meta: "4 bowls",
                },
                {
                    title: "Steam Until Just Set",
                    text: "Bring water to a gentle simmer in a steamer. Steam covered over medium-low heat until the custard is set in the center and the fish flakes easily. Avoid boiling rapidly to keep the texture smooth.",
                    meta: "⏱ 18–20 mins · Medium-low",
                },
                {
                    title: "Garnish & Serve Warm",
                    text: "Spoon a swirl of reserved thick coconut cream on top of each bowl. Finish with the remaining kaffir lime leaf strips and sliced red chili, then serve straight away.",
                    meta: "Serve hot",
                },
            ],
            tips: [
                "Use firm white fish fillets so the pieces hold their shape while steaming.",
                "If you don't have banana leaves, heat-safe ceramic ramekins or small bowls work wonderfully.",
                "Keep the steamer on a gentle simmer — high heat can make the egg custard separate.",
            ],
            serveWith: "Steamed fragrant jasmine rice, crisp cucumber slices, and fresh herbs on the side.",
            storage: "Store leftovers in an airtight container in the fridge for up to 2 days. Reheat gently over low steam.",
            comments: [
                {
                    id: "c-amok-1",
                    author: "Dara Sok",
                    avatar: "./images/User2.png",
                    date: "2 days ago",
                    text: "The tip about reserving 3 tablespoons of thick coconut cream for the top made it look just like a restaurant dish in Siem Reap!",
                },
                {
                    id: "c-amok-2",
                    author: "Lina Kim",
                    avatar: "./images/user3.png",
                    date: "5 days ago",
                    text: "Used ceramic ramekins since I didn't have banana leaves and it still steamed up silky and fragrant. Whole family loved it.",
                },
            ],
        },
        {
            id: "beef-lok-lak",
            title: "Beef Lok Lak",
            category: "Khmer",
            difficulty: "Easy",
            is_featured: true,
            prep_time: 12,
            cook_time: 13,
            servings: 3,
            likes: 96,
            image_url: "./images/dish-lok-lak.jpg",
            image_alt: "Cambodian Beef Lok Lak with lime pepper dipping sauce",
            description:
                "Juicy, high-heat seared beef cubes tossed in a savory caramelized soy-oyster glaze, served over crisp lettuce, tomatoes, and red onions with bright Kampot black pepper lime dipping sauce.",
            tags: ["High Protein", "Dairy-Free", "Quick Meal", "Weeknight Favorite"],
            nutrition: {
                calories: "410 kcal",
                protein: "34 g",
                carbs: "14 g",
                fat: "24 g",
            },
            author: {
                name: "Dara Sok",
                avatar: "./images/User2.png",
                cuisine: "Quick Stir-Fries",
                date: "December 12, 2026",
                note: "The secret is a scorching-hot pan so the beef sears instead of steaming.",
            },
            ingredients: [
                { qty: 450, unit: "g", item: "beef tenderloin or sirloin", note: "cut into 2 cm cubes" },
                { qty: 2, unit: "tbsp", item: "oyster sauce", note: "" },
                { qty: 1.5, unit: "tbsp", item: "soy sauce", note: "" },
                { qty: 1, unit: "tbsp", item: "sugar", note: "" },
                { qty: 3, unit: "cloves", item: "garlic", note: "finely minced" },
                { qty: 2, unit: "tbsp", item: "cooking oil", note: "for high-heat searing" },
                { qty: 1, unit: "tsp", item: "freshly cracked Kampot black pepper", note: "plus extra for sauce" },
                { qty: 2, unit: "tbsp", item: "fresh lime juice", note: "for dipping sauce" },
                { qty: 0.5, unit: "tsp", item: "salt", note: "for dipping sauce" },
                { qty: 1, unit: "head", item: "butter or romaine lettuce", note: "washed and chilled" },
                { qty: 2, unit: "", item: "ripe tomatoes", note: "sliced into rounds" },
                { qty: 0.5, unit: "", item: "red onion", note: "thinly sliced" },
            ],
            steps: [
                {
                    title: "Marinate the Beef Cubes",
                    text: "Toss the cubed beef with oyster sauce, soy sauce, sugar, minced garlic, and half the black pepper. Let marinate while you prep the salad bed.",
                    meta: "⏱ 10 mins",
                },
                {
                    title: "Mix the Lime Pepper Dipping Sauce",
                    text: "In a small dipping bowl, stir together fresh lime juice, sea salt, and plenty of freshly cracked black pepper until the salt mostly dissolves.",
                    meta: "⏱ 2 mins",
                },
                {
                    title: "Arrange the Fresh Salad Bed",
                    text: "Line a wide serving platter with chilled crisp lettuce leaves, overlapping tomato slices, and rings of red onion so everything is ready for the hot beef.",
                    meta: "Ready to plate",
                },
                {
                    title: "Sear Over High Heat",
                    text: "Heat oil in a wok or heavy skillet until lightly smoking. Add beef in a single layer and let sear undisturbed for 1–2 minutes to develop a deep caramelized crust, then toss briefly until cooked to your liking.",
                    meta: "⏱ 4–5 mins · High heat",
                },
                {
                    title: "Spoon & Serve Immediately",
                    text: "Pile the sizzling beef and glossy pan juices straight onto the salad bed. Serve right away with the Kampot pepper lime dipping sauce on the side.",
                    meta: "Serve immediately",
                },
            ],
            tips: [
                "Cook the beef in two batches if your skillet is small — crowding the pan cools it down and prevents searing.",
                "Adding a sunny-side-up fried egg on top turns this into an instant Cambodian café classic.",
                "Freshly cracked black pepper makes a huge difference in the lime dipping sauce.",
            ],
            serveWith: "Warm jasmine rice or tomato rice and a crisp fried egg on top.",
            storage: "Keep the cooked beef separate from the salad. Beef keeps up to 3 days refrigerated; reheat quickly in a hot skillet.",
            comments: [
                {
                    id: "c-loklak-1",
                    author: "Sokha Chan",
                    avatar: "./images/User.png",
                    date: "3 days ago",
                    text: "That pepper-lime sauce balances the savory beef so well! Ready in under 30 minutes on a busy Tuesday.",
                },
            ],
        },
        {
            id: "classic-spaghetti-carbonara",
            title: "Classic Spaghetti Carbonara",
            category: "Italian",
            difficulty: "Easy",
            is_featured: true,
            prep_time: 8,
            cook_time: 12,
            servings: 2,
            likes: 84,
            image_url: "./images/dish-carbonara.jpg",
            image_alt: "Classic Italian Spaghetti Carbonara with Parmesan",
            description:
                "Authentic Roman spaghetti coated in a velvety emulsion of egg yolks, aged Parmesan, crispy rendered pancetta, starchy pasta water, and generous cracked black pepper — zero heavy cream needed.",
            tags: ["Under 20 Mins", "Comfort Food", "5 Core Ingredients"],
            nutrition: {
                calories: "620 kcal",
                protein: "27 g",
                carbs: "68 g",
                fat: "26 g",
            },
            author: {
                name: "Lina Kim",
                avatar: "./images/user3.png",
                cuisine: "Everyday Classics",
                date: "December 14, 2026",
                note: "Take the pan off the heat before adding the egg mixture — creamy perfection every single time.",
            },
            ingredients: [
                { qty: 200, unit: "g", item: "spaghetti", note: "bronze-die preferred" },
                { qty: 120, unit: "g", item: "pancetta or guanciale", note: "diced into small strips" },
                { qty: 3, unit: "large", item: "egg yolks", note: "plus 1 whole egg, room temperature" },
                { qty: 60, unit: "g", item: "Parmigiano-Reggiano or Pecorino Romano", note: "finely grated, plus extra" },
                { qty: 1, unit: "tsp", item: "freshly cracked black pepper", note: "to taste" },
                { qty: 0.5, unit: "cup", item: "reserved starchy pasta water", note: "add gradually" },
                { qty: 1, unit: "tsp", item: "salt", note: "for the pasta boiling water" },
            ],
            steps: [
                {
                    title: "Boil the Spaghetti",
                    text: "Bring a pot of salted water to a rolling boil. Cook spaghetti until just al dente (about 1 minute shy of package directions). Scoop out and reserve at least 1/2 cup of the cloudy pasta water before draining.",
                    meta: "⏱ 9–10 mins",
                },
                {
                    title: "Crisp the Pancetta",
                    text: "While pasta boils, add diced pancetta to a cold skillet and cook over medium heat until golden and crisp with plenty of rendered fat. Turn off the heat.",
                    meta: "⏱ 6–7 mins · Medium",
                },
                {
                    title: "Whisk the Creamy Sauce",
                    text: "In a medium bowl, whisk egg yolks, the whole egg, finely grated cheese, and lots of black pepper until a thick paste forms.",
                    meta: "No cream needed",
                },
                {
                    title: "Toss Off the Heat",
                    text: "Transfer hot drained spaghetti directly into the skillet with pancetta. Let cool for 30 seconds off the burner, then pour in the egg-cheese mixture along with a splash of warm pasta water.",
                    meta: "💡 Pan off burner",
                },
                {
                    title: "Emulsify & Serve",
                    text: "Toss vigorously with tongs, adding more pasta water a tablespoon at a time until a glossy, silky sauce hugs every strand. Plate immediately with extra cheese and black pepper.",
                    meta: "Serve hot",
                },
            ],
            tips: [
                "Always use finely grated cheese (not pre-shredded bagged cheese) so it melts smoothly without clumping.",
                "If the skillet is too hot, the eggs will scramble — removing it from heat guarantees a glossy sauce.",
                "Save more pasta water than you think you need to adjust thickness right before plating.",
            ],
            serveWith: "A crisp arugula lemon salad and garlic toast.",
            storage: "Carbonara is best enjoyed immediately. If storing, refrigerate up to 2 days and reheat gently with a splash of water.",
            comments: [
                {
                    id: "c-carb-1",
                    author: "Dara Sok",
                    avatar: "./images/User2.png",
                    date: "4 days ago",
                    text: "First time making carbonara without scrambling the eggs! Waiting 30 seconds off the heat worked like magic.",
                },
            ],
        },
        {
            id: "thai-green-curry-chicken",
            title: "Thai Green Curry Chicken",
            category: "Thai",
            difficulty: "Medium",
            is_featured: false,
            prep_time: 15,
            cook_time: 15,
            servings: 4,
            likes: 67,
            image_url: "./images/dish-green-curry.jpg",
            image_alt: "Thai Green Curry Chicken with jasmine rice",
            description:
                "Vibrant emerald coconut curry simmered with tender chicken breast or thighs, crisp bell peppers, bamboo shoots, fish sauce, lime, and aromatic fresh Thai sweet basil.",
            tags: ["Gluten-Free", "Dairy-Free", "One-Pot", "Aromatic"],
            nutrition: {
                calories: "385 kcal",
                protein: "29 g",
                carbs: "14 g",
                fat: "24 g",
            },
            author: {
                name: "Sokha Chan",
                avatar: "./images/User.png",
                cuisine: "Southeast Asian Curries",
                date: "December 16, 2026",
                note: "Bloom the curry paste in thick coconut cream first to unlock all its fragrant oils.",
            },
            ingredients: [
                { qty: 500, unit: "g", item: "boneless chicken thighs or breasts", note: "sliced thin" },
                { qty: 400, unit: "ml", item: "coconut milk", note: "full-fat, separated" },
                { qty: 3, unit: "tbsp", item: "Thai green curry paste", note: "more for extra heat" },
                { qty: 1, unit: "cup", item: "chicken broth or water", note: "" },
                { qty: 1, unit: "", item: "red bell pepper", note: "sliced into strips" },
                { qty: 1, unit: "cup", item: "sliced bamboo shoots", note: "drained and rinsed" },
                { qty: 1.5, unit: "tbsp", item: "fish sauce", note: "" },
                { qty: 1, unit: "tbsp", item: "palm sugar or brown sugar", note: "" },
                { qty: 1, unit: "handful", item: "fresh Thai sweet basil leaves", note: "" },
                { qty: 3, unit: "", item: "kaffir lime leaves", note: "lightly torn" },
            ],
            steps: [
                {
                    title: "Fry the Curry Paste",
                    text: "Spoon 4 tablespoons of thick cream from the top of the coconut milk can into a wide pot over medium heat. Stir in the green curry paste and fry for 2–3 minutes until fragrant and shimmering green.",
                    meta: "⏱ 3 mins · Medium",
                },
                {
                    title: "Seal the Chicken",
                    text: "Add the sliced chicken and toss in the aromatic paste for 3 minutes until coated and mostly opaque on the outside.",
                    meta: "⏱ 3 mins",
                },
                {
                    title: "Simmer the Broth",
                    text: "Pour in the remaining coconut milk, chicken broth, and torn kaffir lime leaves. Bring to a gentle simmer and cook uncovered until the chicken is tender.",
                    meta: "⏱ 8 mins · Gentle simmer",
                },
                {
                    title: "Add Vegetables & Balance Flavors",
                    text: "Stir in bell pepper strips and bamboo shoots; simmer 3 minutes so the peppers stay slightly crisp. Season with fish sauce and palm sugar to balance salty, sweet, and spicy notes.",
                    meta: "⏱ 3 mins",
                },
                {
                    title: "Finish with Sweet Basil",
                    text: "Turn off the heat and fold in the fresh Thai basil leaves so they wilt gently and stay bright green. Ladle into bowls and serve hot.",
                    meta: "Serve hot",
                },
            ],
            tips: [
                "Use boneless skinless chicken thighs for extra tenderness when simmering.",
                "Always taste at the end — a splash of fresh lime juice brightens the whole pot.",
                "Stir basil in only after turning off the burner so the aroma stays vibrant.",
            ],
            serveWith: "Fluffy steamed jasmine rice or rice vermicelli noodles.",
            storage: "Tastes even richer the next day! Refrigerate up to 3 days or freeze up to 2 months (without fresh basil).",
            comments: [
                {
                    id: "c-curry-1",
                    author: "Lina Kim",
                    avatar: "./images/user3.png",
                    date: "1 day ago",
                    text: "Frying the paste in the thick coconut cream first made such an incredible difference in flavor.",
                },
            ],
        },
        {
            id: "garlic-butter-salmon",
            title: "Garlic Butter Salmon",
            category: "Seafood",
            difficulty: "Easy",
            is_featured: false,
            prep_time: 5,
            cook_time: 13,
            servings: 2,
            likes: 53,
            image_url: "./images/dish-salmon.jpg",
            image_alt: "Garlic Butter Pan-Seared Salmon with asparagus",
            description:
                "Golden pan-seared salmon fillets with crisp edges, basted continuously in nutty garlic herb butter and bright fresh lemon, served alongside tender roasted asparagus spears.",
            tags: ["Under 20 Mins", "Gluten-Free", "Omega-3 Rich", "Low Carb"],
            nutrition: {
                calories: "445 kcal",
                protein: "36 g",
                carbs: "5 g",
                fat: "31 g",
            },
            author: {
                name: "Dara Sok",
                avatar: "./images/User2.png",
                cuisine: "Healthy Weeknight Meals",
                date: "December 18, 2026",
                note: "Pat the salmon bone-dry before searing — that's the secret to a crisp golden crust.",
            },
            ingredients: [
                { qty: 2, unit: "", item: "salmon fillets (170 g each)", note: "skin-on or skinless, patted dry" },
                { qty: 2, unit: "tbsp", item: "unsalted butter", note: "" },
                { qty: 1, unit: "tbsp", item: "olive oil", note: "" },
                { qty: 3, unit: "cloves", item: "garlic", note: "minced" },
                { qty: 200, unit: "g", item: "fresh asparagus spears", note: "woody ends trimmed" },
                { qty: 0.5, unit: "", item: "fresh lemon", note: "juiced, plus wedges for serving" },
                { qty: 1, unit: "tbsp", item: "fresh parsley or dill", note: "chopped" },
                { qty: 0.5, unit: "tsp", item: "sea salt", note: "" },
                { qty: 0.25, unit: "tsp", item: "black pepper", note: "" },
            ],
            steps: [
                {
                    title: "Dry & Season the Salmon",
                    text: "Blot both salmon fillets thoroughly with paper towels. Season evenly on all sides with sea salt and freshly cracked black pepper.",
                    meta: "⏱ 2 mins",
                },
                {
                    title: "Sear Until Golden",
                    text: "Heat olive oil in a large skillet over medium-high heat. Place salmon in the pan (skin-side down if using skin-on) and sear undisturbed until a crisp golden crust forms.",
                    meta: "⏱ 4–5 mins · Medium-high",
                },
                {
                    title: "Add Asparagus & Garlic Butter",
                    text: "Flip the salmon gently. Add trimmed asparagus spears beside the fish, lower heat to medium, and drop in the butter and minced garlic.",
                    meta: "⏱ 4 mins · Medium",
                },
                {
                    title: "Baste with Herb Butter",
                    text: "Tilt the skillet slightly and spoon the foaming garlic butter over the salmon fillets repeatedly for 1–2 minutes until just flaky and glossy. Squeeze fresh lemon juice over everything.",
                    meta: "💡 Keep spooning",
                },
                {
                    title: "Plate & Garnish",
                    text: "Transfer salmon and tender-crisp asparagus to warm plates, drizzle remaining pan butter over the top, and finish with chopped parsley and lemon wedges.",
                    meta: "Ready to enjoy",
                },
            ],
            tips: [
                "Let salmon sit at room temperature for 10 minutes before cooking so it cooks evenly to the center.",
                "Don't add garlic too early or it can brown too fast — wait until you flip the fish and lower the heat.",
                "Salmon is perfectly cooked when it flakes easily with a fork and still looks moist inside.",
            ],
            serveWith: "Roasted baby potatoes, fluffy quinoa, or garlicky mashed cauliflower.",
            storage: "Store in an airtight container in the fridge up to 2 days. Enjoy chilled over salad or reheat gently.",
            comments: [
                {
                    id: "c-salmon-1",
                    author: "Sokha Chan",
                    avatar: "./images/User.png",
                    date: "6 days ago",
                    text: "One pan, 18 minutes, and tastes like a fancy steakhouse dinner. My go-to Friday meal!",
                },
            ],
        },
        {
            id: "mango-sticky-rice",
            title: "Mango Sticky Rice",
            category: "Desserts",
            difficulty: "Easy",
            is_featured: false,
            prep_time: 10,
            cook_time: 25,
            servings: 4,
            likes: 79,
            image_url: "./images/dish-mango-sticky-rice.jpg",
            image_alt: "Thai Mango Sticky Rice dessert with coconut drizzle",
            description:
                "A classic Southeast Asian dessert featuring ripe, honey-sweet golden mangoes nestled beside warm, glossy coconut glutinous rice, finished with lightly salted coconut cream and toasted sesame seeds.",
            tags: ["Vegetarian", "Vegan", "Gluten-Free", "Sweet Treat"],
            nutrition: {
                calories: "355 kcal",
                protein: "4 g",
                carbs: "58 g",
                fat: "12 g",
            },
            author: {
                name: "Lina Kim",
                avatar: "./images/user3.png",
                cuisine: "Sweet Treats",
                date: "December 20, 2026",
                note: "A tiny pinch of salt in the warm coconut drizzle takes the sweetness to the next level.",
            },
            ingredients: [
                { qty: 1.5, unit: "cups", item: "glutinous (sweet) sticky rice", note: "rinsed until clear & soaked" },
                { qty: 2, unit: "large", item: "ripe golden mangoes", note: "peeled and sliced" },
                { qty: 400, unit: "ml", item: "coconut milk", note: "divided into 1 cup & 2/3 cup" },
                { qty: 0.33, unit: "cup", item: "sugar", note: "plus 1 tbsp for topping sauce" },
                { qty: 0.5, unit: "tsp", item: "salt", note: "divided" },
                { qty: 1, unit: "tsp", item: "cornstarch", note: "mixed with 1 tbsp water for topping" },
                { qty: 1, unit: "tbsp", item: "toasted white sesame seeds", note: "or crispy mung beans" },
            ],
            steps: [
                {
                    title: "Soak & Steam the Sticky Rice",
                    text: "Rinse the glutinous rice until the water runs mostly clear, then soak for 2–4 hours (or overnight). Drain well and steam over simmering water in a cloth-lined steamer until tender and translucent.",
                    meta: "⏱ 20–25 mins steam",
                },
                {
                    title: "Warm the Sweet Coconut Syrup",
                    text: "In a small saucepan over low heat, gently warm 1 cup coconut milk with 1/3 cup sugar and 1/4 tsp salt until fully dissolved. Do not boil.",
                    meta: "⏱ 3 mins · Low heat",
                },
                {
                    title: "Soak the Hot Rice",
                    text: "Transfer the hot steamed rice to a bowl and pour the warm sweet coconut milk over it. Stir gently, cover tightly, and let sit so the grains absorb every drop.",
                    meta: "⏱ 15 mins rest",
                },
                {
                    title: "Make the Salted Coconut Drizzle",
                    text: "Simmer the remaining 2/3 cup coconut milk with 1 tbsp sugar, 1/4 tsp salt, and the cornstarch slurry until lightly thickened and glossy.",
                    meta: "⏱ 3 mins",
                },
                {
                    title: "Slice Mango & Plate",
                    text: "Scoop warm coconut sticky rice onto plates alongside fanned slices of ripe golden mango. Drizzle generously with warm salted coconut cream and sprinkle toasted sesame seeds on top.",
                    meta: "Serve warm",
                },
            ],
            tips: [
                "Use sweet Thai or Cambodian glutinous rice — regular jasmine rice will not give the signature chewy texture.",
                "Pick fragrant mangoes that yield slightly to gentle pressure for maximum sweetness.",
                "Rest the rice covered for 15 minutes after mixing so it stays glossy rather than soupy.",
            ],
            serveWith: "Iced jasmine tea or pandan herbal tea.",
            storage: "Store sticky rice and sliced mango separately. Rice keeps up to 2 days chilled; gently warm for 20–30 seconds before serving.",
            comments: [
                {
                    id: "c-mango-1",
                    author: "Dara Sok",
                    avatar: "./images/User2.png",
                    date: "3 days ago",
                    text: "That slightly salty thickened coconut drizzle makes it taste 100% authentic!",
                },
                {
                    id: "c-mango-2",
                    author: "Sokha Chan",
                    avatar: "./images/User.png",
                    date: "1 week ago",
                    text: "Best weekend dessert. So simple and everyone always asks for seconds.",
                },
            ],
        },
    ];

    const STORAGE_LIKES_KEY = "recipehub_detail_likes_v1";
    const STORAGE_COMMENTS_KEY = "recipehub_detail_comments_v1";

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function formatDuration(minutes) {
        const m = Number(minutes) || 0;
        if (m < 60) return `${m} mins`;
        const h = Math.floor(m / 60);
        const rem = m % 60;
        return rem ? `${h} hr ${rem} min` : `${h} hr`;
    }

    function formatQuantity(value) {
        const rounded = Math.round(value * 100) / 100;
        if (rounded === 0) return "";
        const whole = Math.floor(rounded);
        const frac = rounded - whole;
        const fractions = [
            { val: 0.25, label: "1/4" },
            { val: 0.33, label: "1/3" },
            { val: 0.5, label: "1/2" },
            { val: 0.67, label: "2/3" },
            { val: 0.75, label: "3/4" },
        ];
        for (const f of fractions) {
            if (Math.abs(frac - f.val) < 0.04) {
                return whole > 0 ? `${whole} ${f.label}` : f.label;
            }
        }
        return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(/\.0$/, "");
    }

    function difficultyBadgeClass(diff) {
        const d = String(diff || "").toLowerCase();
        if (d === "easy") return "badge-green";
        if (d === "hard") return "badge-red";
        return "badge-gold";
    }

    function showToast(message, type = "info") {
        let host = document.getElementById("toastContainer");
        if (!host) {
            host = document.createElement("div");
            host.id = "toastContainer";
            host.className = "toast-container";
            document.body.appendChild(host);
        }
        const el = document.createElement("div");
        el.className = `toast ${type}`;
        el.textContent = message;
        host.appendChild(el);
        setTimeout(() => {
            el.style.opacity = "0";
            el.style.transform = "translateY(8px)";
            setTimeout(() => el.remove(), 220);
        }, 2800);
    }

    function readJsonStorage(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (_e) {
            return fallback;
        }
    }

    function writeJsonStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (_e) {
            // Ignore storage quota errors in restricted browsing modes
        }
    }

    function initMobileNav() {
        const menuToggle = document.getElementById("menuToggle");
        const navLinks = document.getElementById("navLinks");
        const navAuthSlot = document.getElementById("navAuthSlot");
        const mobileAuthSlot = document.getElementById("mobileAuthSlot");

        if (!menuToggle || !navLinks || menuToggle.dataset.hamburgerReady) return;
        menuToggle.dataset.hamburgerReady = "true";

        if (navAuthSlot && mobileAuthSlot) {
            mobileAuthSlot.innerHTML = navAuthSlot.innerHTML;
        }

        function setMenuOpen(isOpen) {
            navLinks.classList.toggle("show", isOpen);
            menuToggle.classList.toggle("is-open", isOpen);
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        }

        menuToggle.addEventListener("click", (event) => {
            event.stopPropagation();
            setMenuOpen(!navLinks.classList.contains("show"));
        });

        document.addEventListener("click", (event) => {
            if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) {
                setMenuOpen(false);
            }
        });
    }

    function renderStandaloneRecipe(container, recipe) {
        const likesMap = readJsonStorage(STORAGE_LIKES_KEY, {});
        const commentsMap = readJsonStorage(STORAGE_COMMENTS_KEY, {});
        let isLiked = Boolean(likesMap[recipe.id]);
        let likeCount = recipe.likes + (isLiked ? 1 : 0);
        let currentServings = recipe.servings;
        const checkedIndexes = new Set();

        const totalTime = (Number(recipe.prep_time) || 0) + (Number(recipe.cook_time) || 0);
        const relatedRecipes = LOCAL_RECIPES.filter((r) => r.id !== recipe.id).slice(0, 3);

        document.title = `${recipe.title} | RecipeHub`;

        function getAllComments() {
            const custom = Array.isArray(commentsMap[recipe.id]) ? commentsMap[recipe.id] : [];
            return [...custom, ...recipe.comments];
        }

        function buildIngredientItems() {
            const factor = currentServings / recipe.servings;
            return recipe.ingredients
                .map((ing, idx) => {
                    const scaledQty = formatQuantity(ing.qty * factor);
                    const qtyText = scaledQty
                        ? `${scaledQty}${ing.unit ? ` ${ing.unit}` : ""}`
                        : ing.unit || "";
                    const isChecked = checkedIndexes.has(idx);
                    return `
                        <li class="${isChecked ? "checked" : ""}" data-ing-index="${idx}">
                            <input type="checkbox" ${isChecked ? "checked" : ""} aria-label="Check ${escapeHtml(ing.item)}">
                            <span>
                                ${qtyText ? `<strong class="ingredient-qty">${escapeHtml(qtyText)}</strong> ` : ""}${escapeHtml(ing.item)}${
                                    ing.note ? ` <span class="ingredient-note">(${escapeHtml(ing.note)})</span>` : ""
                                }
                            </span>
                        </li>`;
                })
                .join("");
        }

        function buildCommentsHtml() {
            const rows = getAllComments();
            if (!rows.length) {
                return `<p style="font-size:13px;color:var(--text-soft);padding:12px 0;">No comments yet. Be the first to share a cooking tip!</p>`;
            }
            return rows
                .map((c) => {
                    const avatarHtml = c.avatar
                        ? `<img src="${escapeHtml(c.avatar)}" alt="${escapeHtml(c.author)}" class="comment-avatar">`
                        : `<div class="comment-avatar">${escapeHtml((c.author || "G").charAt(0).toUpperCase())}</div>`;
                    return `
                        <article class="comment-item">
                            ${avatarHtml}
                            <div class="comment-body">
                                <div class="comment-head">
                                    <strong>${escapeHtml(c.author)}</strong>
                                    <small>${escapeHtml(c.date)}</small>
                                </div>
                                <p class="comment-text">${escapeHtml(c.text)}</p>
                                ${
                                    c.isLocal
                                        ? `<div class="comment-actions">
                                                <button type="button" class="text-action-btn danger" data-delete-local-comment="${escapeHtml(c.id)}">🗑 Delete</button>
                                           </div>`
                                        : ""
                                }
                            </div>
                        </article>`;
                })
                .join("");
        }

        function updateProgress() {
            const total = recipe.ingredients.length;
            const done = checkedIndexes.size;
            const textEl = document.getElementById("ingredientsProgressText");
            const fillEl = document.getElementById("ingredientsProgressFill");
            if (textEl) textEl.textContent = `${done} of ${total} ready`;
            if (fillEl) fillEl.style.width = `${total ? Math.round((done / total) * 100) : 0}%`;
        }

        container.innerHTML = `
            <div class="detail-topbar">
                <nav class="breadcrumb" aria-label="Breadcrumb">
                    <a href="./index.html">Home</a>
                    <span>›</span>
                    <a href="./explore_recipes.html">Explore</a>
                    <span>›</span>
                    <a href="./explore_recipes.html?category=${encodeURIComponent(recipe.category)}">${escapeHtml(recipe.category)}</a>
                    <span>›</span>
                    <span aria-current="page">${escapeHtml(recipe.title)}</span>
                </nav>
                <a href="./index.html" class="btn btn-outline btn-sm">← Back to Recipes</a>
            </div>

            <section class="detail-hero">
                <div class="detail-image-wrap">
                    <img src="${escapeHtml(recipe.image_url)}" alt="${escapeHtml(recipe.image_alt || recipe.title)}">
                </div>

                <div class="detail-info">
                    <div class="detail-badges">
                        <span class="badge badge-orange">${escapeHtml(recipe.category)}</span>
                        <span class="badge ${difficultyBadgeClass(recipe.difficulty)}">${escapeHtml(recipe.difficulty)}</span>
                        ${recipe.is_featured ? `<span class="badge badge-gold">★ Popular</span>` : ""}
                    </div>

                    <h1>${escapeHtml(recipe.title)}</h1>
                    <p class="detail-desc">${escapeHtml(recipe.description)}</p>

                    ${
                        recipe.tags && recipe.tags.length
                            ? `<div class="detail-diet-tags">${recipe.tags
                                  .map((t) => `<span class="detail-tag">${escapeHtml(t)}</span>`)
                                  .join("")}</div>`
                            : ""
                    }

                    <div class="detail-meta-grid">
                        <div class="meta-box">
                            <small>⏱ Prep Time</small>
                            <strong>${escapeHtml(formatDuration(recipe.prep_time))}</strong>
                        </div>
                        <div class="meta-box">
                            <small>🔥 Cook Time</small>
                            <strong>${escapeHtml(formatDuration(recipe.cook_time))}</strong>
                        </div>
                        <div class="meta-box">
                            <small>🕒 Total Time</small>
                            <strong>${escapeHtml(formatDuration(totalTime))}</strong>
                        </div>
                        <div class="meta-box">
                            <small>🍽 Servings</small>
                            <strong id="metaServingsValue">${currentServings} servings</strong>
                        </div>
                    </div>

                    <div class="detail-author-card">
                        <img src="${escapeHtml(recipe.author.avatar)}" alt="${escapeHtml(recipe.author.name)}">
                        <div class="detail-author-meta">
                            <strong>${escapeHtml(recipe.author.name)}</strong>
                            <small>Shared ${escapeHtml(recipe.author.date)} · ${escapeHtml(recipe.author.cuisine)}</small>
                            <div class="detail-author-note">"${escapeHtml(recipe.author.note)}"</div>
                        </div>
                    </div>

                    <div class="detail-actions">
                        <button type="button" class="btn ${isLiked ? "btn-accent" : "btn-outline"}" id="detailLikeBtn" aria-pressed="${isLiked}">
                            <span id="detailLikeHeart">${isLiked ? "♥" : "♡"}</span>
                            <span>${isLiked ? "Saved" : "Like"} (<span id="detailLikeCount">${likeCount}</span>)</span>
                        </button>
                        <button type="button" class="btn btn-outline" id="printRecipeBtn">🖨 Print</button>
                        <button type="button" class="btn btn-outline" id="shareRecipeBtn">🔗 Share Link</button>
                    </div>
                </div>
            </section>

            <section class="card detail-nutrition-card" aria-label="Nutrition Summary">
                <div class="detail-nutrition-head">
                    <h2>Nutrition Snapshot</h2>
                    <small>Estimated per serving</small>
                </div>
                <div class="detail-nutrition-grid">
                    <div class="nutrition-box">
                        <strong>${escapeHtml(recipe.nutrition.calories)}</strong>
                        <span>Calories</span>
                    </div>
                    <div class="nutrition-box">
                        <strong>${escapeHtml(recipe.nutrition.protein)}</strong>
                        <span>Protein</span>
                    </div>
                    <div class="nutrition-box">
                        <strong>${escapeHtml(recipe.nutrition.carbs)}</strong>
                        <span>Carbohydrates</span>
                    </div>
                    <div class="nutrition-box">
                        <strong>${escapeHtml(recipe.nutrition.fat)}</strong>
                        <span>Fat</span>
                    </div>
                </div>
            </section>

            <section class="detail-body-grid">
                <div class="card">
                    <div class="ingredients-header">
                        <h2 class="card-title">Ingredients (${recipe.ingredients.length})</h2>
                        <div class="detail-serving-scaler" aria-label="Adjust servings">
                            <button type="button" class="scaler-btn" id="decreaseServingsBtn" aria-label="Decrease servings">−</button>
                            <span class="scaler-label" id="scalerLabel">${currentServings} servings</span>
                            <button type="button" class="scaler-btn" id="increaseServingsBtn" aria-label="Increase servings">+</button>
                        </div>
                    </div>

                    <div class="ingredients-progress">
                        <span id="ingredientsProgressText">0 of ${recipe.ingredients.length} ready</span>
                        <div class="ingredients-progress-bar" aria-hidden="true">
                            <div class="ingredients-progress-fill" id="ingredientsProgressFill"></div>
                        </div>
                    </div>

                    <ul class="ingredients-list" id="ingredientsList">
                        ${buildIngredientItems()}
                    </ul>
                </div>

                <div class="card">
                    <h2 class="card-title">Step-by-Step Instructions (${recipe.steps.length} steps)</h2>
                    <ol class="steps-list">
                        ${recipe.steps
                            .map(
                                (step, idx) => `
                            <li>
                                <span class="step-badge">${idx + 1}</span>
                                <div class="step-content">
                                    <span class="step-title">${escapeHtml(step.title)}</span>
                                    <p class="step-text">${escapeHtml(step.text)}</p>
                                    ${step.meta ? `<span class="step-meta">${escapeHtml(step.meta)}</span>` : ""}
                                </div>
                            </li>`
                            )
                            .join("")}
                    </ol>
                </div>
            </section>

            <section class="card detail-tips-card">
                <h2 class="card-title">Chef's Tips &amp; Serving Guide</h2>
                <div class="detail-tips-grid">
                    <ul class="tips-list">
                        ${recipe.tips
                            .map(
                                (tip) => `
                            <li>
                                <span class="tips-icon" aria-hidden="true">💡</span>
                                <span>${escapeHtml(tip)}</span>
                            </li>`
                            )
                            .join("")}
                    </ul>
                    <div class="serving-storage-stack">
                        <div class="info-callout">
                            <strong>🍚 What to Serve With</strong>
                            <p>${escapeHtml(recipe.serveWith)}</p>
                        </div>
                        <div class="info-callout">
                            <strong>📦 Storage &amp; Reheating</strong>
                            <p>${escapeHtml(recipe.storage)}</p>
                        </div>
                    </div>
                </div>
            </section>

            <section class="card detail-comments-card" id="commentsSection">
                <h2 class="card-title">Community Comments (<span id="commentTotalCount">${getAllComments().length}</span>)</h2>

                <div class="comment-form-box">
                    <form id="newCommentForm">
                        <div class="form-group" style="margin-bottom:12px;">
                            <label for="commentAuthor" class="form-label">Your Name</label>
                            <input type="text" id="commentAuthor" class="form-control" maxlength="60"
                                placeholder="e.g., Sreyneang" required>
                        </div>
                        <div class="form-group" style="margin-bottom:12px;">
                            <label for="commentInput" class="form-label">Share a review or cooking tip</label>
                            <textarea id="commentInput" class="form-control" rows="3" maxlength="1000"
                                placeholder="Tell others how this dish turned out or share your twist..." required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-sm">Post Comment</button>
                    </form>
                </div>

                <div id="commentsList">${buildCommentsHtml()}</div>
            </section>

            <section class="detail-related-section">
                <div class="section-heading">
                    <div>
                        <span class="section-eyebrow">Keep cooking</span>
                        <h2>More Recipes to Try</h2>
                        <p>Explore more popular dishes from the RecipeHub community.</p>
                    </div>
                    <a href="./index.html" class="section-link">View all →</a>
                </div>
                <div class="recipe-grid">
                    ${relatedRecipes
                        .map(
                            (r) => `
                        <article class="recipe-card">
                            <div class="recipe-card-media">
                                <a href="./recipes.ditail.html?id=${encodeURIComponent(r.id)}" class="recipe-card-media-link">
                                    <img src="${escapeHtml(r.image_url)}" alt="${escapeHtml(r.image_alt || r.title)}">
                                </a>
                                <span class="recipe-card-badge">${escapeHtml(r.category)}</span>
                                ${r.is_featured ? `<span class="recipe-card-featured">★ Popular</span>` : ""}
                            </div>
                            <div class="recipe-card-body">
                                <h3 class="recipe-card-title">
                                    <a href="./recipes.ditail.html?id=${encodeURIComponent(r.id)}">${escapeHtml(r.title)}</a>
                                </h3>
                                <p class="recipe-card-desc">${escapeHtml(r.description)}</p>
                                <div class="recipe-card-meta">
                                    <span>⏱ ${formatDuration((Number(r.prep_time) || 0) + (Number(r.cook_time) || 0))}</span>
                                    <span>• ${escapeHtml(r.difficulty)}</span>
                                    <span>• ${r.servings} servings</span>
                                </div>
                                <div class="recipe-card-footer">
                                    <div class="recipe-author">
                                        <img src="${escapeHtml(r.author.avatar)}" alt="${escapeHtml(r.author.name)}" class="recipe-author-avatar">
                                        <span>${escapeHtml(r.author.name)}</span>
                                    </div>
                                    <span class="badge ${r.is_featured ? "badge-orange" : "badge-green"}">♡ ${r.likes}</span>
                                </div>
                                <div class="recipe-card-view-row">
                                    <a href="./recipes.ditail.html?id=${encodeURIComponent(r.id)}" class="recipe-card-view-link">View Recipe →</a>
                                </div>
                            </div>
                        </article>`
                        )
                        .join("")}
                </div>
            </section>
        `;

        // Bind ingredient checkbox toggles
        const ingredientsListEl = document.getElementById("ingredientsList");
        function bindIngredientEvents() {
            ingredientsListEl.querySelectorAll("li[data-ing-index]").forEach((li) => {
                const cb = li.querySelector("input[type='checkbox']");
                const idx = Number(li.dataset.ingIndex);
                li.addEventListener("click", (e) => {
                    if (e.target !== cb) cb.checked = !cb.checked;
                    if (cb.checked) checkedIndexes.add(idx);
                    else checkedIndexes.delete(idx);
                    li.classList.toggle("checked", cb.checked);
                    updateProgress();
                });
            });
        }
        bindIngredientEvents();
        updateProgress();

        // Bind serving scaler buttons
        const decBtn = document.getElementById("decreaseServingsBtn");
        const incBtn = document.getElementById("increaseServingsBtn");
        const scalerLabel = document.getElementById("scalerLabel");
        const metaServingsValue = document.getElementById("metaServingsValue");

        function updateServings(next) {
            currentServings = Math.min(12, Math.max(1, next));
            const label = `${currentServings} serving${currentServings === 1 ? "" : "s"}`;
            scalerLabel.textContent = label;
            metaServingsValue.textContent = label;
            decBtn.disabled = currentServings <= 1;
            incBtn.disabled = currentServings >= 12;
            ingredientsListEl.innerHTML = buildIngredientItems();
            bindIngredientEvents();
            updateProgress();
        }
        decBtn.addEventListener("click", () => updateServings(currentServings - 1));
        incBtn.addEventListener("click", () => updateServings(currentServings + 1));

        // Bind Like button
        const likeBtn = document.getElementById("detailLikeBtn");
        const likeHeart = document.getElementById("detailLikeHeart");
        likeBtn.addEventListener("click", () => {
            isLiked = !isLiked;
            likeCount = recipe.likes + (isLiked ? 1 : 0);
            likesMap[recipe.id] = isLiked;
            writeJsonStorage(STORAGE_LIKES_KEY, likesMap);
            likeBtn.classList.toggle("btn-accent", isLiked);
            likeBtn.classList.toggle("btn-outline", !isLiked);
            likeBtn.setAttribute("aria-pressed", String(isLiked));
            likeHeart.textContent = isLiked ? "♥" : "♡";
            likeBtn.querySelector("span:last-child").innerHTML =
                `${isLiked ? "Saved" : "Like"} (<span id="detailLikeCount">${likeCount}</span>)`;
            showToast(isLiked ? "Added to your saved recipes!" : "Removed from saved recipes.", "success");
        });

        // Bind Print button
        document.getElementById("printRecipeBtn").addEventListener("click", () => window.print());

        // Bind Share button
        document.getElementById("shareRecipeBtn").addEventListener("click", async () => {
            const url = window.location.href;
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(url);
                    showToast("Recipe link copied to clipboard!", "success");
                } else {
                    throw new Error("Clipboard unavailable");
                }
            } catch (_e) {
                showToast("Copy the link from your browser address bar to share.", "info");
            }
        });

        // Bind local comment form & deletion
        const commentForm = document.getElementById("newCommentForm");
        const commentsListEl = document.getElementById("commentsList");
        const commentTotalEl = document.getElementById("commentTotalCount");

        function bindDeleteCommentButtons() {
            commentsListEl.querySelectorAll("[data-delete-local-comment]").forEach((btn) => {
                btn.addEventListener("click", () => {
                    const targetId = btn.dataset.deleteLocalComment;
                    const existing = Array.isArray(commentsMap[recipe.id]) ? commentsMap[recipe.id] : [];
                    commentsMap[recipe.id] = existing.filter((c) => c.id !== targetId);
                    writeJsonStorage(STORAGE_COMMENTS_KEY, commentsMap);
                    commentsListEl.innerHTML = buildCommentsHtml();
                    commentTotalEl.textContent = String(getAllComments().length);
                    bindDeleteCommentButtons();
                    showToast("Comment removed.", "info");
                });
            });
        }
        bindDeleteCommentButtons();

        commentForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const authorInput = document.getElementById("commentAuthor");
            const textInput = document.getElementById("commentInput");
            const author = authorInput.value.trim();
            const text = textInput.value.trim();
            if (!author || !text) return;

            const existing = Array.isArray(commentsMap[recipe.id]) ? commentsMap[recipe.id] : [];
            existing.unshift({
                id: `local-${Date.now()}`,
                author,
                avatar: "",
                date: "Just now",
                text,
                isLocal: true,
            });
            commentsMap[recipe.id] = existing;
            writeJsonStorage(STORAGE_COMMENTS_KEY, commentsMap);

            textInput.value = "";
            commentsListEl.innerHTML = buildCommentsHtml();
            commentTotalEl.textContent = String(getAllComments().length);
            bindDeleteCommentButtons();
            showToast("Comment posted!", "success");
        });
    }

    function renderNotFound(container, requestedId) {
        document.title = "Recipe Not Found | RecipeHub";
        container.innerHTML = `
            <div class="empty-state" style="margin-bottom:36px;">
                <div class="empty-icon">🍽️</div>
                <h3>Recipe Not Found</h3>
                <p>We couldn't find a recipe matching "${escapeHtml(requestedId)}". Pick one of our featured dishes below to view full ingredients and steps.</p>
                <a href="./index.html" class="btn btn-primary">Back to Home</a>
            </div>
            <div class="recipe-grid">
                ${LOCAL_RECIPES.slice(0, 3)
                    .map(
                        (r) => `
                    <article class="recipe-card">
                        <div class="recipe-card-media">
                            <a href="./recipes.ditail.html?id=${encodeURIComponent(r.id)}" class="recipe-card-media-link">
                                <img src="${escapeHtml(r.image_url)}" alt="${escapeHtml(r.title)}">
                            </a>
                            <span class="recipe-card-badge">${escapeHtml(r.category)}</span>
                        </div>
                        <div class="recipe-card-body">
                            <h3 class="recipe-card-title">
                                <a href="./recipes.ditail.html?id=${encodeURIComponent(r.id)}">${escapeHtml(r.title)}</a>
                            </h3>
                            <p class="recipe-card-desc">${escapeHtml(r.description)}</p>
                            <div class="recipe-card-view-row">
                                <a href="./recipes.ditail.html?id=${encodeURIComponent(r.id)}" class="recipe-card-view-link">View Recipe →</a>
                            </div>
                        </div>
                    </article>`
                    )
                    .join("")}
            </div>
        `;
    }

    async function runSupabaseDetail(RH, container, recipeId) {
        const cfg = window.RECIPEHUB_CONFIG || {};
        await RH.auth.init();

        if (!recipeId) {
            renderStandaloneRecipe(container, LOCAL_RECIPES[0]);
            return;
        }

        let recipe = null;
        let isLiked = false;
        let likeCount = 0;

        try {
            const { data, error } = await RH.supabase
                .from("recipes")
                .select(`
                    *,
                    profiles ( id, username, full_name, avatar_url, bio, favorite_cuisine ),
                    likes ( count )
                `)
                .eq("id", recipeId)
                .maybeSingle();

            if (error) throw error;
            if (!data) {
                const localMatch = LOCAL_RECIPES.find((r) => r.id === recipeId);
                if (localMatch) {
                    renderStandaloneRecipe(container, localMatch);
                    return;
                }
                renderNotFound(container, recipeId);
                return;
            }

            recipe = data;
            likeCount = RH.extractCount(recipe.likes);
            document.title = `${recipe.title} | RecipeHub`;

            if (RH.auth.isLoggedIn()) {
                const { data: myLike } = await RH.supabase
                    .from("likes")
                    .select("id")
                    .eq("recipe_id", recipe.id)
                    .eq("user_id", RH.auth.user.id)
                    .maybeSingle();
                isLiked = Boolean(myLike);
            }

            const normalizeList = (raw) => {
                if (Array.isArray(raw)) return raw.filter((item) => String(item).trim() !== "");
                if (typeof raw === "string") {
                    try {
                        const parsed = JSON.parse(raw);
                        if (Array.isArray(parsed)) return parsed;
                    } catch (_e) {
                        return raw.split("\n").map((s) => s.trim()).filter(Boolean);
                    }
                }
                return [];
            };

            const author = recipe.profiles || {};
            const authorName = author.full_name || author.username || "Home Cook";
            const imageUrl = RH.safeUrl(recipe.image_url, RH.PLACEHOLDER_RECIPE_IMAGE);
            const totalTime = (Number(recipe.prep_time) || 0) + (Number(recipe.cook_time) || 0);
            const ingredients = normalizeList(recipe.ingredients);
            const instructions = normalizeList(recipe.instructions);
            const canManage =
                RH.auth.isLoggedIn() &&
                (RH.auth.user.id === recipe.user_id || RH.auth.isAdmin());

            container.innerHTML = `
                <div class="detail-topbar">
                    <nav class="breadcrumb" aria-label="Breadcrumb">
                        <a href="./index.html">Home</a>
                        <span>›</span>
                        <a href="./explore_recipes.html">Explore</a>
                        <span>›</span>
                        <a href="./explore_recipes.html?category=${encodeURIComponent(recipe.category)}">${RH.escapeHtml(recipe.category)}</a>
                        <span>›</span>
                        <span>${RH.escapeHtml(recipe.title)}</span>
                    </nav>
                    <a href="./explore_recipes.html" class="btn btn-outline btn-sm">← Back to Recipes</a>
                </div>

                <section class="detail-hero">
                    <div class="detail-image-wrap">
                        <img src="${RH.escapeHtml(imageUrl)}" alt="${RH.escapeHtml(recipe.title)}"
                             onerror="this.onerror=null;this.src='${RH.PLACEHOLDER_RECIPE_IMAGE}';">
                    </div>

                    <div class="detail-info">
                        <div class="detail-badges">
                            <span class="badge badge-orange">${RH.escapeHtml(recipe.category)}</span>
                            <span class="badge ${RH.difficultyBadgeClass(recipe.difficulty)}">${RH.escapeHtml(recipe.difficulty)}</span>
                            ${recipe.status !== "published" ? `<span class="badge ${RH.statusBadgeClass(recipe.status)}">${RH.escapeHtml(recipe.status)}</span>` : ""}
                            ${recipe.is_featured ? `<span class="badge badge-gold">★ Featured</span>` : ""}
                        </div>

                        <h1>${RH.escapeHtml(recipe.title)}</h1>
                        <p class="detail-desc">${RH.escapeHtml(recipe.description)}</p>

                        <div class="detail-meta-grid">
                            <div class="meta-box">
                                <small>⏱ Prep Time</small>
                                <strong>${RH.escapeHtml(RH.formatDuration(recipe.prep_time))}</strong>
                            </div>
                            <div class="meta-box">
                                <small>🔥 Cook Time</small>
                                <strong>${RH.escapeHtml(RH.formatDuration(recipe.cook_time))}</strong>
                            </div>
                            <div class="meta-box">
                                <small>🕒 Total Time</small>
                                <strong>${RH.escapeHtml(RH.formatDuration(totalTime))}</strong>
                            </div>
                            <div class="meta-box">
                                <small>🍽 Servings</small>
                                <strong>${Number(recipe.servings) || 1} servings</strong>
                            </div>
                        </div>

                        <div class="detail-author-card">
                            ${RH.renderAvatarHtml(author, "author-fallback")}
                            <div class="detail-author-meta">
                                <strong>${RH.escapeHtml(authorName)}</strong>
                                <small>
                                    Shared ${RH.escapeHtml(RH.formatDate(recipe.created_at))}
                                    ${author.favorite_cuisine ? ` · Loves ${RH.escapeHtml(author.favorite_cuisine)}` : ""}
                                </small>
                            </div>
                        </div>

                        <div class="detail-actions">
                            <button type="button" class="btn ${isLiked ? "btn-accent" : "btn-outline"} ${isLiked ? "liked" : ""}" id="detailLikeBtn">
                                <span data-like-heart>${isLiked ? "♥" : "♡"}</span>
                                <span>Like (<span data-like-count>${likeCount}</span>)</span>
                            </button>
                            <button type="button" class="btn btn-outline" id="printRecipeBtn">🖨 Print</button>
                            <button type="button" class="btn btn-outline" id="shareRecipeBtn">🔗 Share Link</button>
                            ${
                                canManage
                                    ? `
                                    <a href="./create-recipe.html?id=${encodeURIComponent(recipe.id)}" class="btn btn-soft">✏️ Edit</a>
                                    <button type="button" class="btn btn-danger-outline" id="deleteRecipeBtn">🗑 Delete</button>
                                    `
                                    : ""
                            }
                        </div>
                    </div>
                </section>

                <section class="detail-body-grid">
                    <div class="card">
                        <h2 class="card-title">Ingredients (${ingredients.length})</h2>
                        <ul class="ingredients-list" id="ingredientsList">
                            ${
                                ingredients.length
                                    ? ingredients
                                          .map(
                                              (item) => `
                                        <li>
                                            <input type="checkbox" aria-label="Check ingredient">
                                            <span>${RH.escapeHtml(item)}</span>
                                        </li>`
                                          )
                                          .join("")
                                    : "<li><span>No ingredients listed.</span></li>"
                            }
                        </ul>
                    </div>

                    <div class="card">
                        <h2 class="card-title">Step-by-Step Instructions (${instructions.length} steps)</h2>
                        <ol class="steps-list">
                            ${
                                instructions.length
                                    ? instructions
                                          .map(
                                              (step, i) => `
                                        <li>
                                            <span class="step-badge">${i + 1}</span>
                                            <div class="step-text">${RH.escapeHtml(step)}</div>
                                        </li>`
                                          )
                                          .join("")
                                    : "<li><span>No instructions listed.</span></li>"
                            }
                        </ol>
                    </div>
                </section>

                <section class="card detail-comments-card" id="commentsSection">
                    <h2 class="card-title">Community Comments (<span id="commentTotalCount">0</span>)</h2>
                    <div id="commentFormWrap" class="comment-form-box"></div>
                    <div id="commentsList">
                        <p style="font-size:12px;color:var(--text-soft);">Loading comments...</p>
                    </div>
                </section>
            `;

            container.querySelectorAll("#ingredientsList input[type='checkbox']").forEach((cb) => {
                cb.addEventListener("change", () => cb.closest("li").classList.toggle("checked", cb.checked));
            });

            const likeBtn = document.getElementById("detailLikeBtn");
            likeBtn.addEventListener("click", async () => {
                const liked = await RH.recipes.toggleLike(recipe.id, likeBtn);
                if (liked === true) {
                    likeBtn.classList.remove("btn-outline");
                    likeBtn.classList.add("btn-accent");
                } else if (liked === false) {
                    likeBtn.classList.remove("btn-accent");
                    likeBtn.classList.add("btn-outline");
                }
            });

            document.getElementById("printRecipeBtn").addEventListener("click", () => window.print());
            document.getElementById("shareRecipeBtn").addEventListener("click", async () => {
                try {
                    await navigator.clipboard.writeText(window.location.href);
                    RH.showToast("Recipe link copied!", "success");
                } catch (_e) {
                    RH.showToast("Copy the URL from your address bar to share.", "info");
                }
            });

            const delBtn = document.getElementById("deleteRecipeBtn");
            if (delBtn) {
                delBtn.addEventListener("click", async () => {
                    const confirmed = await RH.confirmModal({
                        title: "Delete Recipe",
                        message: `Are you sure you want to permanently delete "${recipe.title}"?`,
                        confirmText: "Delete Recipe",
                        danger: true,
                    });
                    if (!confirmed) return;

                    try {
                        const { error: delErr } = await RH.supabase.from("recipes").delete().eq("id", recipe.id);
                        if (delErr) throw delErr;
                        if (recipe.image_path) {
                            await RH.storage.removeFile(
                                (cfg.STORAGE_BUCKETS && cfg.STORAGE_BUCKETS.RECIPES) || "recipe-images",
                                recipe.image_path
                            );
                        }
                        RH.showToast("Recipe deleted successfully.", "success");
                        setTimeout(() => {
                            window.location.href = "./my_recipe.html";
                        }, 600);
                    } catch (err) {
                        RH.showToast(err.message || "Could not delete recipe.", "error");
                    }
                });
            }

            const wrap = document.getElementById("commentFormWrap");
            const loadComments = async () => {
                const listEl = document.getElementById("commentsList");
                const totalEl = document.getElementById("commentTotalCount");
                const { data: comments, error: cErr } = await RH.supabase
                    .from("comments")
                    .select(`id, content, user_id, created_at, profiles ( id, username, full_name, avatar_url )`)
                    .eq("recipe_id", recipe.id)
                    .order("created_at", { ascending: false });
                if (cErr) {
                    listEl.innerHTML = `<p style="color:var(--danger);font-size:12px;">Could not load comments.</p>`;
                    return;
                }
                const rows = comments || [];
                totalEl.textContent = String(rows.length);
                if (!rows.length) {
                    listEl.innerHTML = `<p style="font-size:13px;color:var(--text-soft);padding:12px 0;">No comments yet. Be the first to share your thoughts!</p>`;
                    return;
                }
                listEl.innerHTML = rows
                    .map((c) => {
                        const a = c.profiles || {};
                        const n = a.full_name || a.username || "Home Cook";
                        return `
                            <article class="comment-item">
                                ${RH.renderAvatarHtml(a, "comment-avatar")}
                                <div class="comment-body">
                                    <div class="comment-head">
                                        <strong>${RH.escapeHtml(n)}</strong>
                                        <small>${RH.escapeHtml(RH.formatTimeAgo(c.created_at))}</small>
                                    </div>
                                    <p class="comment-text">${RH.escapeHtml(c.content)}</p>
                                </div>
                            </article>`;
                    })
                    .join("");
            };

            if (!RH.auth.isLoggedIn()) {
                const next = encodeURIComponent(window.location.pathname + window.location.search);
                wrap.innerHTML = `
                    <div class="alert alert-info" style="margin-bottom:0;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                        <span>Log in to share a tip or leave a comment.</span>
                        <a href="./login.html?next=${next}" class="btn btn-primary btn-sm">Log in</a>
                    </div>`;
            } else {
                wrap.innerHTML = `
                    <form id="newCommentForm">
                        <div class="form-group" style="margin-bottom:10px;">
                            <label for="commentInput" class="form-label">Add a comment or cooking tip</label>
                            <textarea id="commentInput" class="form-control" rows="3" maxlength="2000" required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-sm">Post Comment</button>
                    </form>`;
                document.getElementById("newCommentForm").addEventListener("submit", async (e) => {
                    e.preventDefault();
                    const input = document.getElementById("commentInput");
                    const content = input.value.trim();
                    if (!content) return;
                    const { error: iErr } = await RH.supabase.from("comments").insert({
                        recipe_id: recipe.id,
                        user_id: RH.auth.user.id,
                        content,
                    });
                    if (iErr) {
                        RH.showToast(iErr.message || "Could not post comment.", "error");
                        return;
                    }
                    input.value = "";
                    RH.showToast("Comment posted!", "success");
                    await loadComments();
                });
            }

            await loadComments();
        } catch (err) {
            console.error("Recipe detail error:", err);
            const fallback = LOCAL_RECIPES.find((r) => r.id === recipeId);
            if (fallback) {
                renderStandaloneRecipe(container, fallback);
            } else {
                renderNotFound(container, recipeId);
            }
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        initMobileNav();

        const container = document.getElementById("recipeDetailContainer");
        if (!container) return;

        const params = new URLSearchParams(window.location.search);
        const recipeId = params.get("id");
        const RH = window.RecipeHub;

        if (RH && typeof RH.isConfigured === "function" && RH.isConfigured()) {
            runSupabaseDetail(RH, container, recipeId);
            return;
        }

        if (!recipeId) {
            renderStandaloneRecipe(container, LOCAL_RECIPES[0]);
            return;
        }

        const matched = LOCAL_RECIPES.find((r) => r.id === recipeId);
        if (matched) {
            renderStandaloneRecipe(container, matched);
        } else {
            renderNotFound(container, recipeId);
        }
    });
})();
