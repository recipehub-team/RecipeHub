const LANGUAGE_STORAGE_KEY = "recipehub_language";
const KHMER_TRANSLATIONS = {
    "DISCOVER · COOK · SHARE": "ស្វែងយល់ · ចម្អិន · ចែករំលែក",
    "Home": "ទំព័រដើម",
    "Explore": "ស្វែងរក",
    "Share": "ចែករំលែក",
    "Log in": "ចូលគណនី",
    "Register": "ចុះឈ្មោះ",
    "Dark mode": "របៀបងងឹត",
    "Light mode": "របៀបភ្លឺ",
    "Open navigation menu": "បើកម៉ឺនុយរុករក",
    "Toggle navigation": "បិទ/បើកម៉ឺនុយរុករក",
    "All Recipes": "រូបមន្តទាំងអស់",
    "Popular Dishes": "មុខម្ហូបពេញនិយម",
    "Quick Meals": "ម្ហូបរហ័ស",
    "Community": "សហគមន៍",
    "Create Recipe": "បង្កើតរូបមន្ត",
    "My Recipes": "រូបមន្តរបស់ខ្ញុំ",
    "My Profile": "ប្រវត្តិរូបរបស់ខ្ញុំ",
    "Account": "គណនី",
    "© 2026 Chom-En. All rights reserved.": "© ២០២៦ Chom-En។ រក្សាសិទ្ធិគ្រប់យ៉ាង។",
    "A COMMUNITY FOR FOOD LOVERS": "សហគមន៍សម្រាប់អ្នកស្រឡាញ់ម្ហូប",
    "Good food.": "ម្ហូបឆ្ងាញ់ៗ",
    "Great stories.": "រឿងរ៉ាវដ៏អស្ចារ្យ",
    "Shared together.": "ចែករំលែកជាមួយគ្នា",
    "Find your next favorite homemade meal, save inspiration from real home cooks, and publish the recipes that bring family and friends around the table.": "ស្វែងរកម្ហូបធ្វើនៅផ្ទះដែលអ្នកចូលចិត្ត រក្សាទុកគំនិតពីអ្នកចម្អិនពិតៗ និងចែករំលែករូបមន្តដែលនាំគ្រួសារ និងមិត្តភក្តិមកជួបជុំគ្នា។",
    "Explore →": "ស្វែងរក →",
    "Published Recipes": "រូបមន្តដែលបានផ្សព្វផ្សាយ",
    "Community Cooks": "អ្នកចម្អិនក្នុងសហគមន៍",
    "Kitchen Comments": "មតិយោបល់",
    "Fresh from the Chom-En": "ថ្មីៗពីចម្អិន",
    "Made with love": "ធ្វើដោយក្តីស្រឡាញ់",
    "Real recipes by real cooks": "រូបមន្តពិតពីអ្នកចម្អិនពិត",
    "Browse by craving": "ស្វែងរកតាមចំណង់ចំណូលចិត្ត",
    "Explore Categories": "ស្វែងរកតាមប្រភេទ",
    "Jump straight into the dishes you feel like cooking today.": "ជ្រើសរើសមុខម្ហូបដែលអ្នកចង់ចម្អិនថ្ងៃនេះ។",
    "View all →": "មើលទាំងអស់ →",
    "Community favorites": "ចំណូលចិត្តរបស់សហគមន៍",
    "Popular Recipes": "រូបមន្តពេញនិយម",
    "Featured and most-loved dishes straight from our kitchen.": "មុខម្ហូបពិសេស និងពេញនិយមពីផ្ទះបាយរបស់យើង។",
    "See most liked →": "មើលរូបមន្តដែលចូលចិត្តច្រើន →",
    "Popular": "ពេញនិយម",
    "Just added": "ទើបបន្ថែម",
    "Latest from the Kitchen": "ថ្មីៗពីផ្ទះបាយ",
    "Newly published recipes from home cooks everywhere.": "រូបមន្តថ្មីៗពីអ្នកចម្អិននៅគ្រប់ទីកន្លែង។",
    "Explore all recipes →": "ស្វែងរករូបមន្តទាំងអស់ →",
    "Have a signature dish to share?": "មានមុខម្ហូបពិសេសចង់ចែករំលែកទេ?",
    "Create your free account, upload mouth-watering photos, and share your step-by-step recipe with food lovers around the world.": "បង្កើតគណនីឥតគិតថ្លៃ បង្ហោះរូបម្ហូបដ៏ទាក់ទាញ និងចែករំលែករូបមន្តជាជំហានៗជាមួយអ្នកស្រឡាញ់ម្ហូបជុំវិញពិភពលោក។",
    "+ Share Your Recipe": "+ ចែករំលែករូបមន្តរបស់អ្នក",
    "Good food tastes even better when it is shared.": "ម្ហូបឆ្ងាញ់កាន់តែពិសេសនៅពេលបានចែករំលែក។",
    "Good food tastes even better when it is shared. Explore step-by-step dishes crafted by home cooks.": "ម្ហូបឆ្ងាញ់កាន់តែពិសេសនៅពេលបានចែករំលែក។ ស្វែងយល់ពីមុខម្ហូបជាជំហានៗដែលបង្កើតដោយអ្នកចម្អិននៅផ្ទះ។",
    "Search by dish name, ingredient, or flavor — then click any card to view clear cooking instructions.": "ស្វែងរកតាមឈ្មោះម្ហូប គ្រឿងផ្សំ ឬរសជាតិ រួចចុចលើកាតដើម្បីមើលវិធីចម្អិន។",
    "+ Share a Recipe": "+ ចែករំលែករូបមន្ត",
    "All Categories": "គ្រប់ប្រភេទ",
    "Any Difficulty": "គ្រប់កម្រិត",
    "Easy": "ងាយស្រួល",
    "Medium": "មធ្យម",
    "Hard": "ពិបាក",
    "Newest First": "ថ្មីបំផុតមុន",
    "Most Liked": "ចូលចិត្តច្រើនបំផុត",
    "Fastest to Cook": "ចម្អិនលឿនបំផុត",
    "Oldest First": "ចាស់បំផុតមុន",
    "Reset": "កំណត់ឡើងវិញ",
    "Loading recipes...": "កំពុងផ្ទុករូបមន្ត...",
    "Search dish, ingredient, tag, or cook...": "ស្វែងរកម្ហូប គ្រឿងផ្សំ ស្លាក ឬអ្នកចម្អិន...",
    "Search recipes": "ស្វែងរករូបមន្ត",
    "Filter by category": "ត្រងតាមប្រភេទ",
    "Filter by difficulty": "ត្រងតាមកម្រិតលំបាក",
    "Sort recipes": "តម្រៀបរូបមន្ត",
    "Your Kitchen": "ផ្ទះបាយរបស់អ្នក",
    "View, edit, publish, or remove the recipes you have created.": "មើល កែសម្រួល ផ្សព្វផ្សាយ ឬលុបរូបមន្តដែលអ្នកបានបង្កើត។",
    "+ Create New Recipe": "+ បង្កើតរូបមន្តថ្មី",
    "Published": "បានផ្សព្វផ្សាយ",
    "Drafts": "សេចក្តីព្រាង",
    "Total Likes Received": "ចំនួនចូលចិត្តសរុប",
    "Your Cookbook": "សៀវភៅរូបមន្តរបស់អ្នក",
    "All Statuses": "គ្រប់ស្ថានភាព",
    "Published Only": "តែរូបមន្តដែលបានផ្សព្វផ្សាយ",
    "Drafts Only": "តែសេចក្តីព្រាង",
    "Hidden by Admin": "បានលាក់ដោយអ្នកគ្រប់គ្រង",
    "Change Cover": "ប្តូររូបគម្រប",
    "Home Cook": "អ្នកចម្អិននៅផ្ទះ",
    "Member": "សមាជិក",
    "Recipes Shared": "រូបមន្តដែលបានចែករំលែក",
    "Liked Recipes": "រូបមន្តដែលបានចូលចិត្ត",
    "Edit Profile": "កែសម្រួលប្រវត្តិរូប",
    "Password & Security": "ពាក្យសម្ងាត់ និងសុវត្ថិភាព",
    "Profile Information": "ព័ត៌មានប្រវត្តិរូប",
    "Update your personal details and cooking specialty.": "ធ្វើបច្ចុប្បន្នភាពព័ត៌មានផ្ទាល់ខ្លួន និងជំនាញចម្អិនរបស់អ្នក។",
    "Full Name": "ឈ្មោះពេញ",
    "Username": "ឈ្មោះអ្នកប្រើ",
    "Email Address": "អាសយដ្ឋានអ៊ីមែល",
    "Favorite Cuisine": "ម្ហូបដែលចូលចិត្ត",
    "Short Bio": "ប្រវត្តិខ្លី",
    "Save Changes": "រក្សាទុកការផ្លាស់ប្តូរ",
    "Keep your account safe with a strong password.": "ការពារគណនីរបស់អ្នកដោយប្រើពាក្យសម្ងាត់រឹងមាំ។",
    "New Password": "ពាក្យសម្ងាត់ថ្មី",
    "Confirm New Password": "បញ្ជាក់ពាក្យសម្ងាត់ថ្មី",
    "Update Password": "ធ្វើបច្ចុប្បន្នភាពពាក្យសម្ងាត់",
    "Loading recipe details...": "កំពុងផ្ទុកព័ត៌មានរូបមន្ត...",
    "Welcome Back": "សូមស្វាគមន៍ត្រឡប់មកវិញ",
    "Your kitchen community missed you.": "សហគមន៍ផ្ទះបាយរបស់អ្នកនឹកអ្នក។",
    "Log in to publish new dishes, bookmark favorites with likes, and swap cooking tips with fellow food lovers.": "ចូលគណនីដើម្បីផ្សព្វផ្សាយម្ហូបថ្មី រក្សាទុកម្ហូបដែលចូលចិត្ត និងចែករំលែកគន្លឹះចម្អិនជាមួយអ្នកស្រឡាញ់ម្ហូបផ្សេងទៀត។",
    "✓ Publish & edit your own recipes anytime": "✓ ផ្សព្វផ្សាយ និងកែសម្រួលរូបមន្តរបស់អ្នកគ្រប់ពេល",
    "✓ Upload food photos to Supabase Storage": "✓ បង្ហោះរូបម្ហូបទៅ Supabase Storage",
    "✓ Like, comment & manage your profile": "✓ ចូលចិត្ត បញ្ចេញមតិ និងគ្រប់គ្រងប្រវត្តិរូប",
    "Protected with Supabase Auth & Row Level Security": "ការពារដោយ Supabase Auth និង Row Level Security",
    "Log in to RecipeHub": "ចូលគណនី RecipeHub",
    "Enter your email address and password to continue.": "បញ្ចូលអាសយដ្ឋានអ៊ីមែល និងពាក្យសម្ងាត់ដើម្បីបន្ត។",
    "Password": "ពាក្យសម្ងាត់",
    "Forgot password?": "ភ្លេចពាក្យសម្ងាត់មែនទេ?",
    "Remember login session on this device": "ចងចាំការចូលគណនីនៅលើឧបករណ៍នេះ",
    "Don't have an account yet?": "មិនទាន់មានគណនីមែនទេ?",
    "Create one free": "បង្កើតគណនីឥតគិតថ្លៃ",
    "Free Community Account": "គណនីសហគមន៍ឥតគិតថ្លៃ",
    "Start sharing the meals you love.": "ចាប់ផ្តើមចែករំលែកម្ហូបដែលអ្នកចូលចិត្ត។",
    "Create your account in seconds and build your own online cookbook shared with home cooks everywhere.": "បង្កើតគណនីក្នុងរយៈពេលខ្លី និងបង្កើតសៀវភៅរូបមន្តអនឡាញផ្ទាល់ខ្លួន ដើម្បីចែករំលែកជាមួយអ្នកចម្អិននៅគ្រប់ទីកន្លែង។",
    "✓ Unlimited homemade recipes & drafts": "✓ រូបមន្តធ្វើនៅផ្ទះ និងសេចក្តីព្រាងគ្មានកំណត់",
    "✓ High-quality recipe image uploads": "✓ បង្ហោះរូបភាពរូបមន្តដែលមានគុណភាពខ្ពស់",
    "✓ Save liked recipes & join discussions": "✓ រក្សាទុករូបមន្តដែលចូលចិត្ត និងចូលរួមការពិភាក្សា",
    "New accounts automatically receive the standard user role": "គណនីថ្មីទទួលបានតួនាទីអ្នកប្រើប្រាស់ស្តង់ដារដោយស្វ័យប្រវត្តិ",
    "Create your account!": "បង្កើតគណនីរបស់អ្នក!",
    "Join our community of home cooks sharing inspiration every day.": "ចូលរួមសហគមន៍អ្នកចម្អិននៅផ្ទះ ដែលចែករំលែកគំនិតថ្មីៗរៀងរាល់ថ្ងៃ។",
    "Confirm Password": "បញ្ជាក់ពាក្យសម្ងាត់",
    "Already have an account?": "មានគណនីរួចហើយមែនទេ?",
    "Log in here": "ចូលគណនីនៅទីនេះ",
    "Create New Recipe": "បង្កើតរូបមន្តថ្មី",
    "Fill in each clear section below — your recipe will appear with the exact full layout on the Recipe Details page.": "បំពេញផ្នែកនីមួយៗខាងក្រោម — រូបមន្តរបស់អ្នកនឹងបង្ហាញក្នុងទម្រង់ពេញលេញនៅលើទំព័រព័ត៌មានរូបមន្ត។",
    "View Sample": "មើលគំរូ",
    "Share Recipe": "ចែករំលែករូបមន្ត",
    "← Back to Home": "← ត្រឡប់ទៅទំព័រដើម",
    "1. Recipe Basics": "១. ព័ត៌មានមូលដ្ឋានរូបមន្ត",
    "Recipe Title *": "ចំណងជើងរូបមន្ត *",
    "Short Description *": "ការពិពណ៌នាខ្លី *",
    "Category *": "ប្រភេទ *",
    "Difficulty *": "កម្រិតលំបាក *",
    "Prep Time (min) *": "រយៈពេលរៀបចំ (នាទី) *",
    "Cook Time (min) *": "រយៈពេលចម្អិន (នាទី) *",
    "Servings *": "ចំនួនចំណែក *",
    "Dietary & Style Tags (optional)": "ស្លាករបបអាហារ និងរចនាប័ទ្ម (ជាជម្រើស)",
    "2. Recipe Photo": "២. រូបថតម្ហូប",
    "3. Author Card Details": "៣. ព័ត៌មានអ្នកនិពន្ធ",
    "Your Name / Cook Name": "ឈ្មោះរបស់អ្នក / ឈ្មោះអ្នកចម្អិន",
    "Cuisine Specialty": "ជំនាញម្ហូប",
    "Short Cook's Note (optional)": "កំណត់ចំណាំអ្នកចម្អិន (ជាជម្រើស)",
    "4. Nutrition Snapshot": "៤. ព័ត៌មានអាហារូបត្ថម្ភ",
    "Calories": "កាឡូរី",
    "Protein": "ប្រូតេអ៊ីន",
    "Carbohydrates": "កាបូអ៊ីដ្រាត",
    "Fat": "ខ្លាញ់",
    "5. Ingredients (": "៥. គ្រឿងផ្សំ (",
    "6. Step-by-Step Instructions (": "៦. វិធីធ្វើជាជំហានៗ (",
    "7. Chef's Tips & Serving Guide": "៧. គន្លឹះអ្នកចម្អិន និងការណែនាំបម្រើ",
    "Helpful Cooking Tips (optional)": "គន្លឹះចម្អិនមានប្រយោជន៍ (ជាជម្រើស)",
    "What to Serve With": "អ្វីដែលគួរបម្រើជាមួយ",
    "Storage & Reheating": "ការរក្សាទុក និងកម្ដៅឡើងវិញ",
    "Visibility": "ការបង្ហាញ",
    "Save as Draft": "រក្សាទុកជាសេចក្តីព្រាង",
    "Clear Form": "សម្អាតទម្រង់",
    "Publish & View Recipe →": "ផ្សព្វផ្សាយ និងមើលរូបមន្ត →",
    "Live Detail Preview": "មើលព័ត៌មានជាមុនផ្ទាល់",
    "Updates as you type": "ធ្វើបច្ចុប្បន្នភាពពេលអ្នកវាយ",
    "Your Recipe Title": "ចំណងជើងរូបមន្តរបស់អ្នក",
    "Total Time": "រយៈពេលសរុប",
    "Servings": "ចំនួនចំណែក",
    "Ingredients": "គ្រឿងផ្សំ",
    "Instructions": "វិធីធ្វើ",
    "Readiness Checklist": "បញ្ជីត្រួតពិនិត្យការរួចរាល់",
    "Clear recipe title": "មានចំណងជើងរូបមន្តច្បាស់លាស់",
    "Short description": "ការពិពណ៌នាខ្លី",
    "Dish photo selected": "បានជ្រើសរើសរូបថតម្ហូប",
    "At least 1 ingredient": "មានគ្រឿងផ្សំយ៉ាងហោចណាស់ ១ មុខ",
    "At least 1 instruction step": "មានវិធីធ្វើយ៉ាងហោចណាស់ ១ ជំហាន",
    "Profile cover": "រូបគម្របប្រវត្តិរូប",
    "Change cover photo": "ប្តូររូបគម្រប",
    "Remove cover photo": "លុបរូបគម្រប",
    "Profile photo": "រូបថតប្រវត្តិរូប",
    "Change photo": "ប្តូររូបថត",
    "Profile sections": "ផ្នែកប្រវត្តិរូប",
    "Your full name": "ឈ្មោះពេញរបស់អ្នក",
    "e.g., chef_name": "ឧទាហរណ៍៖ chef_name",
    "e.g., Khmer, Italian, Korean": "ឧទាហរណ៍៖ Khmer, Italian, Korean",
    "Tell the community about your cooking style...": "ប្រាប់សហគមន៍អំពីរបៀបចម្អិនរបស់អ្នក...",
    "At least 6 characters": "យ៉ាងហោចណាស់ ៦ តួអក្សរ",
    "Repeat new password": "វាយពាក្យសម្ងាត់ថ្មីម្តងទៀត",
    "Full name must be at least 2 characters.": "ឈ្មោះពេញត្រូវមានយ៉ាងហោចណាស់ ២ តួអក្សរ។",
    "Username must be at least 3 characters (letters, numbers, underscore).": "ឈ្មោះអ្នកប្រើត្រូវមានយ៉ាងហោចណាស់ ៣ តួអក្សរ (អក្សរ លេខ ឬសញ្ញាគូសក្រោម)។",
    "Profile updated successfully!": "បានធ្វើបច្ចុប្បន្នភាពប្រវត្តិរូបដោយជោគជ័យ!",
    "Profile saved successfully!": "បានរក្សាទុកប្រវត្តិរូបដោយជោគជ័យ!",
    "Could not update profile.": "មិនអាចធ្វើបច្ចុប្បន្នភាពប្រវត្តិរូបបានទេ។",
    "Passwords do not match.": "ពាក្យសម្ងាត់មិនត្រូវគ្នាទេ។",
    "No email address found for this account.": "រកមិនឃើញអាសយដ្ឋានអ៊ីមែលសម្រាប់គណនីនេះទេ។",
    "New password must be at least 6 characters.": "ពាក្យសម្ងាត់ថ្មីត្រូវមានយ៉ាងហោចណាស់ ៦ តួអក្សរ។",
    "Password updated successfully!": "បានធ្វើបច្ចុប្បន្នភាពពាក្យសម្ងាត់ដោយជោគជ័យ!",
    "Password changed!": "បានប្តូរពាក្យសម្ងាត់!",
    "Cover photo updated!": "បានធ្វើបច្ចុប្បន្នភាពរូបគម្រប!",
    "Cover photo removed.": "បានលុបរូបគម្រប។",
    "Profile photo updated!": "បានធ្វើបច្ចុប្បន្នភាពរូបថតប្រវត្តិរូប!",
    "Please choose an image file.": "សូមជ្រើសរើសឯកសាររូបភាព។",
    "Cover image must be 5 MB or smaller.": "រូបគម្របត្រូវមានទំហំ ៥ MB ឬតិចជាងនេះ។",
    "Cover photo updated, but the old image could not be removed.": "បានធ្វើបច្ចុប្បន្នភាពរូបគម្រប ប៉ុន្តែមិនអាចលុបរូបចាស់បានទេ។",
    "Cover removed, but its stored image could not be deleted.": "បានលុបរូបគម្រប ប៉ុន្តែមិនអាចលុបរូបដែលបានរក្សាទុកបានទេ។",
    "Profile photo updated, but the old image could not be removed.": "បានធ្វើបច្ចុប្បន្នភាពរូបថតប្រវត្តិរូប ប៉ុន្តែមិនអាចលុបរូបចាស់បានទេ។",
    "Could not upload avatar.": "មិនអាចបង្ហោះរូបប្រវត្តិរូបបានទេ។",
    "Could not save your new password. Please check browser storage settings.": "មិនអាចរក្សាទុកពាក្យសម្ងាត់ថ្មីបានទេ។ សូមពិនិត្យការកំណត់ផ្ទុកទិន្នន័យរបស់កម្មវិធីរុករក។",
    "Password updated and saved! Use your new password next time you log in.": "បានធ្វើបច្ចុប្បន្នភាព និងរក្សាទុកពាក្យសម្ងាត់! ប្រើពាក្យសម្ងាត់ថ្មីនៅពេលចូលគណនីលើកក្រោយ។",
    "Uploading...": "កំពុងបង្ហោះ...",
    "Saving...": "កំពុងរក្សាទុក...",
    "Updating...": "កំពុងធ្វើបច្ចុប្បន្នភាព...",
    "Translate this page to Khmer": "បកប្រែទំព័រនេះជាភាសាខ្មែរ",
    "Show this page in English": "បង្ហាញទំព័រនេះជាភាសាអង់គ្លេស",
    "Khmer is on. Some recipe and user-submitted content may remain in its original language.": "បានប្តូរទៅភាសាខ្មែរ។ ខ្លឹមសាររូបមន្ត និងខ្លឹមសារដែលអ្នកប្រើបានបញ្ចូលខ្លះអាចនៅជាភាសាដើម។",
    "English is on.": "បានប្តូរទៅភាសាអង់គ្លេស។",
    "Language changed for this page, but could not be saved for future pages.": "បានប្តូរភាសាសម្រាប់ទំព័រនេះ ប៉ុន្តែមិនអាចរក្សាទុកសម្រាប់ទំព័របន្ទាប់បានទេ។",
    "Khmer translation is unavailable right now. Please try again later.": "មិនអាចបង្ហាញអត្ថបទខ្មែរនៅពេលនេះបានទេ។ សូមព្យាយាមម្តងទៀតនៅពេលក្រោយ។",
    "Adjust servings": "កែតម្រូវចំនួនចំណែក",
    "Decrease servings": "បន្ថយចំនួនចំណែក",
    "Increase servings": "បង្កើនចំនួនចំណែក",
    "Prep Time": "ពេលរៀបចំ",
    "Cook Time": "ពេលចម្អិន",
    "Total Time": "រយៈពេលសរុប",
    "Featured": "ពិសេស",
    "Print": "បោះពុម្ព",
    "Share Link": "ចែករំលែកតំណ",
    "Edit": "កែសម្រួល",
    "Delete": "លុប",
    "Back": "ត្រឡប់ក្រោយ",
    "Back to Recipes": "ត្រឡប់ទៅរូបមន្ត",
    "Step-by-Step Instructions": "វិធីធ្វើជាជំហានៗ",
    "Community Comments": "មតិយោបល់សហគមន៍",
    "No ingredients listed.": "មិនមានបញ្ជីគ្រឿងផ្សំទេ។",
    "No instructions listed.": "មិនមានវិធីធ្វើទេ។",
    "white fish fillets (catfish, cod, or tilapia)": "សាច់ត្រីសាច់ស (ត្រីប្រា ត្រីកូដ ឬត្រីទីឡាព្យា)",
    "full-fat coconut milk": "ខ្ទិះដូងខាប់",
    "yellow kroeung paste": "គ្រឿងការីលឿង",
    "fish sauce": "ទឹកត្រី",
    "palm sugar or brown sugar": "ស្ករត្នោត ឬស្ករត្នោតខ្មៅ",
    "eggs": "ស៊ុត",
    "kaffir lime leaves": "ស្លឹកក្រូចសើច",
    "young spinach or noni leaves": "ស្លឹកស្ពៃខ្ចី ឬស្លឹកននោង",
    "mild red chili": "ម្ទេសក្រហមមិនសូវហឹរ",
    "salt": "អំបិល",
    "banana leaf bowls or oven-safe ramekins": "ពែងស្លឹកចេក ឬពែងដាក់ឡបាន",
    "beef tenderloin or sirloin": "សាច់គោផ្នែកចង្កេះ ឬសាច់សាច់ចង្កេះខាងលើ",
    "oyster sauce": "ទឹកប្រេងខ្យង",
    "soy sauce": "ទឹកស៊ីអ៊ីវ",
    "sugar": "ស្ករ",
    "garlic": "ខ្ទឹមស",
    "cooking oil": "ប្រេងចម្អិន",
    "freshly cracked Kampot black pepper": "ម្រេចខ្មៅកំពតបុកថ្មីៗ",
    "fresh lime juice": "ទឹកក្រូចឆ្មារស្រស់",
    "butter or romaine lettuce": "សាឡាត់ប៊ឺតធឺ ឬសាឡាត់រ៉ូម៉េន",
    "ripe tomatoes": "ប៉េងប៉ោះទុំ",
    "red onion": "ខ្ទឹមបារាំងក្រហម",
    "spaghetti": "ស្ប៉ាហ្គេទី",
    "pancetta or guanciale": "សាច់ជ្រូកប៉ាន់សេតតា ឬហ្គាន់ចាលេ",
    "egg yolks": "ផ្នែកលឿងនៃស៊ុត",
    "Parmigiano-Reggiano or Pecorino Romano": "ឈីស Parmigiano-Reggiano ឬ Pecorino Romano",
    "freshly cracked black pepper": "ម្រេចខ្មៅបុកថ្មីៗ",
    "reserved starchy pasta water": "ទឹកដាំប៉ាស្តាដែលបានទុក",
    "napa cabbage": "ស្ពៃប៉េកាំង",
    "coarse sea salt": "អំបិលសមុទ្រគ្រាប់ធំ",
    "sea salt": "អំបិលសមុទ្រ",
    "Korean gochugaru chili flakes": "ម្ទេសហ្គោឈូហ្គារូកូរ៉េ",
    "fresh ginger": "ខ្ញីស្រស់",
    "fish sauce or soy sauce": "ទឹកត្រី ឬទឹកស៊ីអ៊ីវ",
    "scallions (green onions)": "ខ្ទឹមបារាំងខៀវ",
    "carrot": "ការ៉ុត",
    "toasted white sesame seeds": "គ្រាប់ល្ងសលីង",
    "salmon fillets (170 g each)": "សាច់ត្រីសាម៉ុង (១៧០ ក្រាមក្នុងមួយដុំ)",
    "unsalted butter": "ប៊ឺគ្មានអំបិល",
    "olive oil": "ប្រេងអូលីវ",
    "fresh asparagus spears": "ដើមអាស្ប៉ារ៉ាហ្គឹសស្រស់",
    "fresh lemon": "ក្រូចឆ្មារស្រស់",
    "fresh parsley or dill": "ជីប៉ាសលីស្រស់ ឬជីដីល",
    "black pepper": "ម្រេចខ្មៅ",
    "glutinous (sweet) sticky rice": "អង្ករដំណើប",
    "ripe golden mangoes": "ស្វាយទុំ",
    "coconut milk": "ខ្ទិះដូង",
    "cornstarch": "ម្សៅពោត",
    "cut into 2 cm cubes": "កាត់ជាដុំទំហំ ២ សង់ទីម៉ែត្រ",
    "reserve 3 tbsp for topping": "ទុក ៣ ស្លាបព្រាបាយសម្រាប់ដាក់ពីលើ",
    "lemongrass, galangal, turmeric, garlic": "គល់ស្លឹកគ្រៃ រំដេង រមៀត និងខ្ទឹមស",
    "adjust to taste": "កែតម្រូវតាមរសជាតិ",
    "lightly beaten": "វាយបន្តិច",
    "very finely julienned": "ហាន់ជាសរសៃស្តើងៗ",
    "roughly torn": "ហែកជាដុំៗ",
    "thinly sliced for garnish": "ហាន់ស្តើងៗសម្រាប់តុបតែង",
    "thinly sliced": "ហាន់ស្តើងៗ",
    "for steaming": "សម្រាប់ចំហុយ",
    "finely minced": "ចិញ្ច្រាំឱ្យម៉ត់",
    "for high-heat searing": "សម្រាប់ឆាដោយកម្តៅខ្លាំង",
    "plus extra for sauce": "និងបន្ថែមសម្រាប់ទឹកជ្រលក់",
    "for dipping sauce": "សម្រាប់ទឹកជ្រលក់",
    "washed and chilled": "លាងស្អាត និងធ្វើឱ្យត្រជាក់",
    "sliced into rounds": "ហាន់ជាចំណិតមូល",
    "bronze-die preferred": "គួរជ្រើសរើសប្រភេទធ្វើដោយពុម្ពសំរឹទ្ធ",
    "diced into small strips": "ហាន់ជាបន្ទះតូចៗ",
    "plus 1 whole egg, room temperature": "បន្ថែមស៊ុតមួយគ្រាប់ទាំងមូល សីតុណ្ហភាពបន្ទប់",
    "finely grated, plus extra": "កិនឱ្យម៉ត់ និងទុកបន្ថែមខ្លះ",
    "to taste": "តាមរសជាតិ",
    "add gradually": "បន្ថែមបន្តិចម្តងៗ",
    "for the pasta boiling water": "សម្រាប់ទឹកស្ងោរប៉ាស្តា",
    "cut into quarters or bite-size pieces": "កាត់ជាបួនចំណែក ឬជាដុំតូចល្មម",
    "for salting the cabbage": "សម្រាប់ប្រឡាក់ស្ពៃ",
    "minced": "ចិញ្ច្រាំ",
    "grated": "កិនឱ្យម៉ត់",
    "cut into 2-inch pieces": "កាត់ជាបំណែកទំហំ ២ អ៊ីញ",
    "julienned": "ហាន់ជាសរសៃ",
    "for garnish": "សម្រាប់តុបតែង",
    "skin-on or skinless, patted dry": "មានស្បែក ឬគ្មានស្បែក រួចជូតឱ្យស្ងួត",
    "woody ends trimmed": "កាត់ចុងរឹងចេញ",
    "juiced, plus wedges for serving": "ច្របាច់យកទឹក និងកាត់ជាចំណិតសម្រាប់បម្រើ",
    "chopped": "ចិញ្ច្រាំ",
    "rinsed until clear & soaked": "លាងរហូតទឹកថ្លា រួចត្រាំ",
    "peeled and sliced": "បកសំបក និងហាន់ជាចំណិត",
    "divided into 1 cup & 2/3 cup": "ចែកជា ១ ពែង និង ២/៣ ពែង",
    "plus 1 tbsp for topping sauce": "បន្ថែម ១ ស្លាបព្រាបាយសម្រាប់ទឹកជ្រលក់",
    "divided": "ចែកទុក",
    "mixed with 1 tbsp water for topping": "លាយជាមួយទឹក ១ ស្លាបព្រាបាយសម្រាប់ដាក់ពីលើ",
    "or crispy mung beans": "ឬសណ្តែកបាយបំពងឱ្យស្រួយ"
};
const ENGLISH_TRANSLATIONS = Object.fromEntries(
    Object.entries(KHMER_TRANSLATIONS).map(([english, khmer]) => [khmer, english])
);

const languageToggle = document.getElementById("languageToggle");
const languageToggleStatus = document.getElementById("languageToggleStatus");
const languageToggleImage = document.getElementById("languageToggleImage");
const originalText = new WeakMap();
const renderedText = new WeakMap();
const originalAttributes = new WeakMap();
const renderedAttributes = new WeakMap();
const translatableAttributes = ["alt", "aria-label", "placeholder", "title"];

function getSavedLanguage() {
    try {
        return localStorage.getItem(LANGUAGE_STORAGE_KEY) === "km" ? "km" : "en";
    } catch {
        return "en";
    }
}

function getTextTranslation(text, language) {
    const trimmed = text.trim();
    let translated = language === "km" ? KHMER_TRANSLATIONS[trimmed] : ENGLISH_TRANSLATIONS[trimmed];
    if (!translated && language === "km" && /^Joined .+/.test(trimmed)) {
        translated = trimmed.replace(/^Joined /, "បានចូលរួម ");
    }
    if (!translated && language === "en" && /^បានចូលរួម .+/.test(trimmed)) {
        translated = trimmed.replace(/^បានចូលរួម /, "Joined ");
    }
    if (!translated && language === "en") {
        const quantity = trimmed.match(/^((?:\d+\s+)?\d+(?:\.\d+)?(?:\/\d+)?)\s+(ក្រាម|មីលីលីត្រ|ស្លាបព្រាបាយ|ស្លាបព្រាកាហ្វេ|ពែង|ធំ|កំពឹស|ក្បាល|ដើម|មធ្យម)$/);
        const units = {
            "ក្រាម": "g",
            "មីលីលីត្រ": "ml",
            "ស្លាបព្រាបាយ": "tbsp",
            "ស្លាបព្រាកាហ្វេ": "tsp",
            "ពែង": "cup",
            "ធំ": "large",
            "កំពឹស": "cloves",
            "ក្បាល": "head",
            "ដើម": "stalks",
            "មធ្យម": "medium"
        };
        const stepHeading = trimmed.match(/^វិធីធ្វើជាជំហានៗ \((\d+) ជំហាន\)$/);
        const servings = trimmed.match(/^(\d+) ចំណែក$/);
        const progress = trimmed.match(/^រួចរាល់ (\d+) ក្នុងចំណោម (\d+)$/);
        const checkedIngredient = trimmed.match(/^ធីក (.+)$/);
        if (quantity) translated = `${quantity[1]} ${units[quantity[2]]}`;
        else if (stepHeading) translated = `Step-by-Step Instructions (${stepHeading[1]} steps)`;
        else if (servings) translated = `${servings[1]} servings`;
        else if (progress) translated = `${progress[1]} of ${progress[2]} ready`;
        else if (checkedIngredient) {
            translated = `Check ${getTextTranslation(checkedIngredient[1], language).trim()}`;
        } else if (/^គ្រឿងផ្សំ \(\d+\)$/.test(trimmed)) {
            translated = trimmed.replace(/^គ្រឿងផ្សំ/, "Ingredients");
        }
    }
    if (!translated && language === "km") {
        const quantity = trimmed.match(/^((?:\d+\s+)?\d+(?:\.\d+)?(?:\/\d+)?)\s+(g|ml|tbsp|tsp|cup|cups|large|cloves|head|stalks|medium)$/);
        const units = {
            g: "ក្រាម",
            ml: "មីលីលីត្រ",
            tbsp: "ស្លាបព្រាបាយ",
            tsp: "ស្លាបព្រាកាហ្វេ",
            cup: "ពែង",
            cups: "ពែង",
            large: "ធំ",
            cloves: "កំពឹស",
            head: "ក្បាល",
            stalks: "ដើម",
            medium: "មធ្យម"
        };
        if (quantity) translated = `${quantity[1]} ${units[quantity[2]]}`;
    }
    if (!translated && language === "km" && /^Ingredients \(\d+\)$/.test(trimmed)) {
        translated = trimmed.replace(/^Ingredients/, "គ្រឿងផ្សំ");
    }
    if (!translated && language === "km") {
        const stepHeading = trimmed.match(/^Step-by-Step Instructions \((\d+) steps\)$/);
        const servings = trimmed.match(/^(\d+) servings$/);
        const progress = trimmed.match(/^(\d+) of (\d+) ready$/);
        const checkedIngredient = trimmed.match(/^Check (.+)$/);
        if (stepHeading) translated = `វិធីធ្វើជាជំហានៗ (${stepHeading[1]} ជំហាន)`;
        else if (servings) translated = `${servings[1]} ចំណែក`;
        else if (progress) translated = `រួចរាល់ ${progress[1]} ក្នុងចំណោម ${progress[2]}`;
        else if (checkedIngredient) {
            const ingredient = getTextTranslation(checkedIngredient[1], language).trim();
            translated = `ធីក ${ingredient}`;
        }
    }
    if (!translated && language === "km" && trimmed.startsWith("(") && trimmed.endsWith(")")) {
        const inner = getTextTranslation(trimmed.slice(1, -1), language);
        if (inner !== trimmed.slice(1, -1)) translated = `(${inner})`;
    }
    if (!translated) return text;
    return `${text.slice(0, text.indexOf(trimmed))}${translated}${text.slice(text.indexOf(trimmed) + trimmed.length)}`;
}

function translateTextNode(node, language) {
    const currentText = node.nodeValue;
    const lastRenderedText = renderedText.get(node);
    if (lastRenderedText !== currentText || !originalText.has(node)) {
        originalText.set(node, currentText);
    }

    const sourceText = originalText.get(node);
    const translatedText = getTextTranslation(sourceText, language);
    renderedText.set(node, translatedText);
    if (node.nodeValue !== translatedText) node.nodeValue = translatedText;
}

function translateAttributes(element, language) {
    if (element.matches("#languageToggle, .notranslate")) return;

    let sources = originalAttributes.get(element);
    let rendered = renderedAttributes.get(element);
    if (!sources) {
        sources = new Map();
        rendered = new Map();
        originalAttributes.set(element, sources);
        renderedAttributes.set(element, rendered);
    }

    translatableAttributes.forEach((attribute) => {
        if (!element.hasAttribute(attribute)) return;
        const currentValue = element.getAttribute(attribute);
        if (rendered.get(attribute) !== currentValue || !sources.has(attribute)) {
            sources.set(attribute, currentValue);
        }

        const sourceValue = sources.get(attribute);
        const translatedValue = getTextTranslation(sourceValue, language);
        rendered.set(attribute, translatedValue);
        if (currentValue !== translatedValue) element.setAttribute(attribute, translatedValue);
    });
}

function translateElement(element, language) {
    translateAttributes(element, language);
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (parent && !parent.closest("script, style, .notranslate, [translate='no']")) {
            translateTextNode(node, language);
        }
    }
}

function updateLanguageToggle(language) {
    if (!languageToggle) return;
    const isKhmer = language === "km";
    languageToggleImage.src = isKhmer ? "./images/English%20Logo.png" : "./images/Khmer%20Logo.png";
    const label = isKhmer
        ? KHMER_TRANSLATIONS["Show this page in English"]
        : "Translate this page to Khmer";
    languageToggle.setAttribute("aria-label", label);
    languageToggle.title = label;
    languageToggle.setAttribute("aria-pressed", String(isKhmer));
}

function applyLanguage(language) {
    document.documentElement.lang = language;
    translateElement(document.body, language);
    updateLanguageToggle(language);
}

function setLanguage(language) {
    applyLanguage(language);
    let saved = true;
    try {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
        saved = false;
    }

    if (languageToggleStatus) {
        languageToggleStatus.textContent = language === "km"
            ? KHMER_TRANSLATIONS["Khmer is on. Some recipe and user-submitted content may remain in its original language."]
            : KHMER_TRANSLATIONS["English is on."];
        if (!saved) {
            languageToggleStatus.textContent += ` ${KHMER_TRANSLATIONS["Language changed for this page, but could not be saved for future pages."]}`;
        }
    }
}

if (languageToggle) {
    languageToggle.addEventListener("click", () => {
        setLanguage(document.documentElement.lang === "km" ? "en" : "km");
    });
}

const languageObserver = new MutationObserver((mutations) => {
    const language = document.documentElement.lang;
    mutations.forEach((mutation) => {
        if (mutation.type === "characterData") {
            const parent = mutation.target.parentElement;
            if (parent && !parent.closest("script, style, .notranslate, [translate='no']")) {
                translateTextNode(mutation.target, language);
            }
        } else if (mutation.type === "attributes") {
            translateAttributes(mutation.target, language);
        } else {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === Node.ELEMENT_NODE) translateElement(node, language);
                else if (node.nodeType === Node.TEXT_NODE) translateTextNode(node, language);
            });
        }
    });
});

languageObserver.observe(document.body, {
    attributes: true,
    attributeFilter: translatableAttributes,
    characterData: true,
    childList: true,
    subtree: true
});

applyLanguage(getSavedLanguage());
