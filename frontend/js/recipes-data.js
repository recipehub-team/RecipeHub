/* ============================================================
   Chom-En / RecipeHub - Shared Recipe Catalog & UI Helpers (recipes-data.js)
   Single source of truth for Explore and Recipe Details pages.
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
                    meta: "8 mins",
                },
                {
                    title: "Build the Coconut Curry Base",
                    text: "In a large mixing bowl, whisk the kroeung paste with coconut milk (set aside 3 tbsp of thick cream for garnish) until smooth and golden. Stir in fish sauce, palm sugar, salt, and beaten eggs.",
                    meta: "Whisk until silky",
                },
                {
                    title: "Fold in the Fish",
                    text: "Gently fold the fish cubes and half of the finely sliced kaffir lime leaves into the custard mixture. Let sit for 5 minutes so the fish absorbs the aromatic herbs.",
                    meta: "5 mins rest",
                },
                {
                    title: "Fill the Bowls",
                    text: "Divide the fish and curry custard evenly among the lined banana leaf bowls or ramekins, filling them about three-quarters full to leave room for the custard to puff slightly.",
                    meta: "4 bowls",
                },
                {
                    title: "Steam Until Just Set",
                    text: "Bring water to a gentle simmer in a steamer. Steam covered over medium-low heat until the custard is set in the center and the fish flakes easily. Avoid boiling rapidly to keep the texture smooth.",
                    meta: "18–20 mins · Medium-low",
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
                    meta: "10 mins",
                },
                {
                    title: "Mix the Lime Pepper Dipping Sauce",
                    text: "In a small dipping bowl, stir together fresh lime juice, sea salt, and plenty of freshly cracked black pepper until the salt mostly dissolves.",
                    meta: "2 mins",
                },
                {
                    title: "Arrange the Fresh Salad Bed",
                    text: "Line a wide serving platter with chilled crisp lettuce leaves, overlapping tomato slices, and rings of red onion so everything is ready for the hot beef.",
                    meta: "Ready to plate",
                },
                {
                    title: "Sear Over High Heat",
                    text: "Heat oil in a wok or heavy skillet until lightly smoking. Add beef in a single layer and let sear undisturbed for 1–2 minutes to develop a deep caramelized crust, then toss briefly until cooked to your liking.",
                    meta: "4–5 mins · High heat",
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
                    meta: "9–10 mins",
                },
                {
                    title: "Crisp the Pancetta",
                    text: "While pasta boils, add diced pancetta to a cold skillet and cook over medium heat until golden and crisp with plenty of rendered fat. Turn off the heat.",
                    meta: "6–7 mins · Medium",
                },
                {
                    title: "Whisk the Creamy Sauce",
                    text: "In a medium bowl, whisk egg yolks, the whole egg, finely grated cheese, and lots of black pepper until a thick paste forms.",
                    meta: "No cream needed",
                },
                {
                    title: "Toss Off the Heat",
                    text: "Transfer hot drained spaghetti directly into the skillet with pancetta. Let cool for 30 seconds off the burner, then pour in the egg-cheese mixture along with a splash of warm pasta water.",
                    meta: "Pan off burner",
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
            id: "korean-kimchi",
            title: "Korean Kimchi",
            category: "Korean",
            difficulty: "Easy",
            is_featured: false,
            prep_time: 20,
            cook_time: 10,
            servings: 4,
            likes: 67,
            image_url: "./images/dish-korean-kimchi.jpg",
            image_alt: "Homemade Korean Kimchi with scallions and sesame seeds",
            description:
                "Crisp, tangy, and boldly spicy homemade napa cabbage kimchi coated in aromatic gochugaru chili paste with garlic, ginger, scallions, julienned carrots, and toasted sesame seeds.",
            tags: ["Gluten-Free", "Dairy-Free", "Traditional", "Spicy"],
            nutrition: {
                calories: "65 kcal",
                protein: "3 g",
                carbs: "11 g",
                fat: "1 g",
            },
            author: {
                name: "Sokha Chan",
                avatar: "./images/User.png",
                cuisine: "Korean Home Cooking",
                date: "December 16, 2026",
                note: "Taste as you go — adjust the gochugaru flakes to match your favorite spice level.",
            },
            ingredients: [
                { qty: 1, unit: "large", item: "napa cabbage", note: "cut into quarters or bite-size pieces" },
                { qty: 0.25, unit: "cup", item: "coarse sea salt", note: "for salting the cabbage" },
                { qty: 0.5, unit: "cup", item: "Korean gochugaru chili flakes", note: "adjust to taste" },
                { qty: 4, unit: "cloves", item: "garlic", note: "minced" },
                { qty: 1, unit: "tbsp", item: "fresh ginger", note: "grated" },
                { qty: 2, unit: "tbsp", item: "fish sauce or soy sauce", note: "" },
                { qty: 1, unit: "tbsp", item: "sugar", note: "" },
                { qty: 4, unit: "stalks", item: "scallions (green onions)", note: "cut into 2-inch pieces" },
                { qty: 1, unit: "medium", item: "carrot", note: "julienned" },
                { qty: 1, unit: "tbsp", item: "toasted white sesame seeds", note: "for garnish" },
            ],
            steps: [
                {
                    title: "Salt the Napa Cabbage",
                    text: "Toss the cut napa cabbage with coarse sea salt in a large bowl until evenly coated. Let rest until wilted and flexible, turning once halfway through.",
                    meta: "20 mins rest",
                },
                {
                    title: "Rinse & Drain Well",
                    text: "Rinse the salted cabbage thoroughly under cold water 2–3 times to remove excess salt. Squeeze gently and drain completely in a colander.",
                    meta: "Drain dry",
                },
                {
                    title: "Mix the Gochugaru Paste",
                    text: "In a bowl, stir together the gochugaru chili flakes, minced garlic, grated ginger, fish sauce (or soy sauce), sugar, and a splash of water to form a bright red paste.",
                    meta: "5 mins",
                },
                {
                    title: "Coat Cabbage & Veggies",
                    text: "Wearing gloves, massage the chili paste thoroughly into every leaf along with the scallions and julienned carrots until evenly coated.",
                    meta: "5 mins",
                },
                {
                    title: "Pack, Rest & Garnish",
                    text: "Pack tightly into a clean jar or serving bowl. Enjoy fresh right away sprinkled with toasted sesame seeds, or ferment at room temperature for 1–2 days before chilling.",
                    meta: "Serve fresh or fermented",
                },
            ],
            tips: [
                "Always wear kitchen gloves when mixing the gochugaru paste to protect your hands.",
                "Press the cabbage down tightly when jarring to push out air pockets for crisp fermentation.",
                "Older, tangier kimchi is amazing for kimchi fried rice and kimchi stew.",
            ],
            serveWith: "Warm steamed rice, grilled meats, fried eggs, or noodle bowls.",
            storage: "Keep refrigerated in an airtight glass jar for up to 3–4 weeks.",
            comments: [
                {
                    id: "c-kimchi-1",
                    author: "Lina Kim",
                    avatar: "./images/user3.png",
                    date: "1 day ago",
                    text: "Crisp, bright, and the perfect balance of spicy and garlicky! Goes with everything.",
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
                    meta: "2 mins",
                },
                {
                    title: "Sear Until Golden",
                    text: "Heat olive oil in a large skillet over medium-high heat. Place salmon in the pan (skin-side down if using skin-on) and sear undisturbed until a crisp golden crust forms.",
                    meta: "4–5 mins · Medium-high",
                },
                {
                    title: "Add Asparagus & Garlic Butter",
                    text: "Flip the salmon gently. Add trimmed asparagus spears beside the fish, lower heat to medium, and drop in the butter and minced garlic.",
                    meta: "4 mins · Medium",
                },
                {
                    title: "Baste with Herb Butter",
                    text: "Tilt the skillet slightly and spoon the foaming garlic butter over the salmon fillets repeatedly for 1–2 minutes until just flaky and glossy. Squeeze fresh lemon juice over everything.",
                    meta: "Keep spooning",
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
            image_alt: "Mango Sticky Rice dessert with coconut drizzle",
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
                    meta: "20–25 mins steam",
                },
                {
                    title: "Warm the Sweet Coconut Syrup",
                    text: "In a small saucepan over low heat, gently warm 1 cup coconut milk with 1/3 cup sugar and 1/4 tsp salt until fully dissolved. Do not boil.",
                    meta: "3 mins · Low heat",
                },
                {
                    title: "Soak the Hot Rice",
                    text: "Transfer the hot steamed rice to a bowl and pour the warm sweet coconut milk over it. Stir gently, cover tightly, and let sit so the grains absorb every drop.",
                    meta: "15 mins rest",
                },
                {
                    title: "Make the Salted Coconut Drizzle",
                    text: "Simmer the remaining 2/3 cup coconut milk with 1 tbsp sugar, 1/4 tsp salt, and the cornstarch slurry until lightly thickened and glossy.",
                    meta: "3 mins",
                },
                {
                    title: "Slice Mango & Plate",
                    text: "Scoop warm coconut sticky rice onto plates alongside fanned slices of ripe golden mango. Drizzle generously with warm salted coconut cream and sprinkle toasted sesame seeds on top.",
                    meta: "Serve warm",
                },
            ],
            tips: [
                "Use sweet Cambodian glutinous rice — regular jasmine rice will not give the signature chewy texture.",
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
    const STORAGE_RATINGS_KEY = "recipehub_ratings_v1";
    const CUSTOM_RECIPES_KEY = "recipehub_custom_recipes_v1";

    const BASE_RATINGS = {
        "cambodian-fish-amok": { 5: 19, 4: 4, 3: 1, 2: 0, 1: 0 },
        "beef-lok-lak": { 5: 14, 4: 5, 3: 1, 2: 0, 1: 0 },
        "classic-spaghetti-carbonara": { 5: 12, 4: 4, 3: 2, 2: 0, 1: 0 },
        "korean-kimchi": { 5: 11, 4: 3, 3: 1, 2: 0, 1: 0 },
        "garlic-butter-salmon": { 5: 9, 4: 4, 3: 1, 2: 0, 1: 0 },
        "mango-sticky-rice": { 5: 15, 4: 3, 3: 1, 2: 0, 1: 0 },
    };

    const DEFAULT_CATEGORIES = [
        "Khmer",
        "Italian",
        "Korean",
        "Seafood",
        "Quick Meals",
        "Desserts",
        "Soups & Curries",
        "Main Course",
        "Breakfast",
        "Salads",
    ];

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

    function debounce(fn, wait = 250) {
        let timer;
        return function (...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), wait);
        };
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

    function getCustomRecipes() {
        const list = readJsonStorage(CUSTOM_RECIPES_KEY, []);
        return Array.isArray(list) ? list : [];
    }

    function getAllRecipes() {
        return [...getCustomRecipes(), ...LOCAL_RECIPES];
    }

    function getPublishedRecipes() {
        return getAllRecipes().filter((r) => !r.status || r.status === "published");
    }

    function getLikesMap() {
        return readJsonStorage(STORAGE_LIKES_KEY, {});
    }

    function toggleLocalLike(recipeId) {
        const likesMap = getLikesMap();
        const next = !likesMap[recipeId];
        likesMap[recipeId] = next;
        writeJsonStorage(STORAGE_LIKES_KEY, likesMap);
        return next;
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

    function getRatingsMap() {
        return readJsonStorage(STORAGE_RATINGS_KEY, {});
    }

    function computeRatingStats(breakdown, userRating) {
        const clean = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        [5, 4, 3, 2, 1].forEach((s) => {
            clean[s] = Math.max(0, Number(breakdown && breakdown[s]) || 0);
        });
        const total = clean[5] + clean[4] + clean[3] + clean[2] + clean[1];
        const sum = clean[5] * 5 + clean[4] * 4 + clean[3] * 3 + clean[2] * 2 + clean[1];
        return {
            avg: total > 0 ? Math.round((sum / total) * 10) / 10 : 0,
            count: total,
            userRating: userRating >= 1 && userRating <= 5 ? userRating : 0,
            breakdown: clean,
        };
    }

    function getRatingStats(recipeId) {
        const base = BASE_RATINGS[recipeId] || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        const breakdown = { ...base };
        const saved = Number(getRatingsMap()[recipeId]) || 0;
        const userRating = saved >= 1 && saved <= 5 ? Math.round(saved) : 0;
        if (userRating) {
            breakdown[userRating] = (breakdown[userRating] || 0) + 1;
        }
        return computeRatingStats(breakdown, userRating);
    }

    function setLocalRating(recipeId, stars) {
        const map = getRatingsMap();
        const value = Math.round(Number(stars) || 0);
        if (value >= 1 && value <= 5) {
            map[recipeId] = value;
        } else {
            delete map[recipeId];
        }
        writeJsonStorage(STORAGE_RATINGS_KEY, map);
        return getRatingStats(recipeId);
    }

    function renderCardActions(recipe, likesMap) {
        const map = likesMap || getLikesMap();
        const isLiked = Boolean(map[recipe.id]);
        const likeCount = (Number(recipe.likes) || 0) + (isLiked ? 1 : 0);
        const safeId = escapeHtml(recipe.id);
        const safeTitle = escapeHtml(recipe.title || "Recipe");

        return `
            <div class="recipe-card-actions" data-card-id="${safeId}">
                <button type="button" class="card-action-pill card-like-pill${isLiked ? " active" : ""}" data-card-like="${safeId}" aria-label="Like ${safeTitle}" aria-pressed="${isLiked}" title="Like">
                    <svg class="card-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
                    </svg>
                    <span class="card-action-count">${likeCount}</span>
                </button>
                <button type="button" class="card-action-pill card-dislike-pill" data-card-dislike="${safeId}" aria-label="Heartbreak ${safeTitle}" aria-pressed="false" title="Heartbreak">
                    <svg class="card-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
                        <path d="m12 13-1-1 2-2-3-3 2-2"></path>
                    </svg>
                </button>
                <button type="button" class="card-action-pill card-share-pill" data-card-share="${safeId}" aria-label="Share ${safeTitle}" title="Share">
                    <svg class="card-action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <circle cx="18" cy="5" r="3"></circle>
                        <circle cx="6" cy="12" r="3"></circle>
                        <circle cx="18" cy="19" r="3"></circle>
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                    </svg>
                </button>
            </div>
        `;
    }

    function bindCardActions(container) {
        if (!container || container.dataset.cardActionsBound === "true") return;
        container.dataset.cardActionsBound = "true";

        container.addEventListener("click", async (event) => {
            const btn = event.target.closest(".card-action-pill");
            if (!btn || !container.contains(btn)) return;

            event.preventDefault();
            event.stopPropagation();

            const actions = btn.closest(".recipe-card-actions");
            const card = btn.closest(".recipe-card");
            const recipeId = actions ? actions.dataset.cardId : "";
            const recipe = getAllRecipes().find((r) => r.id === recipeId);

            if (btn.classList.contains("card-like-pill")) {
                const countEl = btn.querySelector(".card-action-count");
                let isActive;

                if (recipe) {
                    isActive = toggleLocalLike(recipe.id);
                    if (countEl) {
                        countEl.textContent = String((Number(recipe.likes) || 0) + (isActive ? 1 : 0));
                    }
                    showToast(
                        isActive ? `Saved "${recipe.title}"!` : `Removed "${recipe.title}" from saved.`,
                        "success"
                    );
                } else {
                    isActive = btn.classList.toggle("active");
                    if (countEl) {
                        const current = parseInt(countEl.textContent, 10) || 0;
                        countEl.textContent = String(Math.max(0, current + (isActive ? 1 : -1)));
                    }
                }

                btn.classList.toggle("active", isActive);
                btn.setAttribute("aria-pressed", String(isActive));

                if (isActive && actions) {
                    const dislikeBtn = actions.querySelector(".card-dislike-pill");
                    if (dislikeBtn) {
                        dislikeBtn.classList.remove("active");
                        dislikeBtn.setAttribute("aria-pressed", "false");
                    }
                }
                return;
            }

            if (btn.classList.contains("card-dislike-pill")) {
                const isActive = btn.classList.toggle("active");
                btn.setAttribute("aria-pressed", String(isActive));

                if (isActive && actions) {
                    const likeBtn = actions.querySelector(".card-like-pill");
                    if (likeBtn && likeBtn.classList.contains("active")) {
                        likeBtn.classList.remove("active");
                        likeBtn.setAttribute("aria-pressed", "false");
                        const countEl = likeBtn.querySelector(".card-action-count");
                        if (recipe) {
                            const likesMap = getLikesMap();
                            likesMap[recipe.id] = false;
                            writeJsonStorage(STORAGE_LIKES_KEY, likesMap);
                            if (countEl) countEl.textContent = String(Number(recipe.likes) || 0);
                        } else if (countEl) {
                            const current = parseInt(countEl.textContent, 10) || 0;
                            countEl.textContent = String(Math.max(0, current - 1));
                        }
                    }
                }
                return;
            }

            if (btn.classList.contains("card-share-pill")) {
                const titleLink = card ? card.querySelector(".recipe-card-title a") : null;
                const title = recipe ? recipe.title : (titleLink ? titleLink.textContent.trim() : "Chom-En Recipe");
                const url = titleLink ? titleLink.href : window.location.href;

                try {
                    if (navigator.share) {
                        await navigator.share({ title, url });
                    } else if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(url);
                        showToast("Recipe link copied to clipboard!", "success");
                    }
                    btn.classList.add("copied");
                    btn.setAttribute("title", "Link copied!");
                    setTimeout(() => {
                        btn.classList.remove("copied");
                        btn.setAttribute("title", "Share");
                    }, 1500);
                } catch (err) {
                    if (err && err.name !== "AbortError") {
                        console.warn("Could not share recipe:", err);
                    }
                }
            }
        });
    }

    window.ChomEnData = {
        LOCAL_RECIPES,
        DEFAULT_CATEGORIES,
        STORAGE_LIKES_KEY,
        STORAGE_COMMENTS_KEY,
        STORAGE_RATINGS_KEY,
        CUSTOM_RECIPES_KEY,
        escapeHtml,
        formatDuration,
        formatQuantity,
        difficultyBadgeClass,
        debounce,
        showToast,
        readJsonStorage,
        writeJsonStorage,
        getCustomRecipes,
        getAllRecipes,
        getPublishedRecipes,
        getLikesMap,
        toggleLocalLike,
        getRatingStats,
        setLocalRating,
        computeRatingStats,
        renderCardActions,
        bindCardActions,
        initMobileNav,
    };
})();