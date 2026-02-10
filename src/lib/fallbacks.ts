/**
 * Offline Fallback Content
 *
 * Static content to serve when the AI API is unavailable.
 * Ensures the app remains usable even without connectivity.
 */

export const fallbackStories = [
    {
        title: "The Curious Little Star",
        content: "High up in the night sky, there lived a curious little star named Twinkle. Unlike the other stars, Twinkle wanted to see what was below the clouds.\n\nOne night, Twinkle gathered all her courage and leaped off the sky! She floated down gently, past fluffy clouds and sleepy birds, until she landed in a beautiful garden.\n\nIn the garden, she met a kind firefly named Flash. \"Why did you come down here?\" asked Flash. \"I wanted to see the flowers everyone talks about!\" said Twinkle.\n\nFlash showed Twinkle the roses, tulips, and sunflowers. Each one was more beautiful than Twinkle had imagined. \"They're lovely,\" she whispered, \"but I miss my friends in the sky.\"\n\n\"You can always visit,\" said Flash with a smile. So Twinkle floated back up to the sky, shining brighter than ever because now she had a friend on the ground too.",
        moral: "Curiosity leads to wonderful discoveries, and true friends can be found anywhere.",
    },
    {
        title: "The Brave Little Paintbrush",
        content: "In an old art studio, there lived a little paintbrush named Pip. Pip was smaller than all the other brushes and felt like he could never paint anything important.\n\nOne day, a young girl named Maya picked up Pip. \"You're perfect for what I need,\" she said with a smile. Maya used Pip to paint tiny, delicate flowers on a birthday card for her grandmother.\n\nWhen Grandmother opened the card, tears of joy rolled down her cheeks. \"These are the most beautiful flowers I've ever seen!\" she said.\n\nPip couldn't believe it. His small size wasn't a weakness — it was his superpower! From that day on, Pip painted the finest details in every artwork, and everyone agreed that the littlest brush made the biggest difference.",
        moral: "Being different is not a weakness — it can be your greatest strength.",
    },
    {
        title: "The Rainbow Bridge",
        content: "After a gentle rain, a magical rainbow appeared over the village of Meadowbrook. But this wasn't an ordinary rainbow — it was a bridge!\n\nTwo friends, Leo the lion cub and Bella the butterfly, decided to walk across it. With each step, the colors beneath their feet played beautiful music.\n\nRed played drums, orange strummed a guitar, yellow rang bells, green played a flute, blue hummed softly, and purple sang the sweetest melody.\n\nAt the top of the rainbow, they found a cloud made of cotton candy! They shared it and laughed until the sun began to set.\n\n\"We should head back,\" said Bella. As they walked down, they realized the real treasure wasn't the cotton candy — it was the adventure they shared together.",
        moral: "The best adventures are the ones shared with friends.",
    },
];

export const fallbackQuiz = {
    "3-5": [
        { question: "How many is this: ⭐⭐⭐?", answer: "3", hint: "Count each star!", encouragement: "You can count! 🎉" },
        { question: "What number comes after 4?", answer: "5", hint: "Count: 1, 2, 3, 4, ...?", encouragement: "Amazing! 🌟" },
        { question: "How many is this: 🍎🍎?", answer: "2", hint: "Count the apples!", encouragement: "Great counting! ⭐" },
        { question: "Show me 1 finger. How many is that?", answer: "1", hint: "Just one!", encouragement: "Perfect! 👏" },
        { question: "How many is this: 🌈🌈🌈🌈?", answer: "4", hint: "Count each rainbow!", encouragement: "You're a star! 💫" },
    ],
    "6-8": [
        { question: "12 + 7 = ?", answer: "19", hint: "Start from 12 and count up 7", encouragement: "Brilliant! 🎉" },
        { question: "25 - 8 = ?", answer: "17", hint: "Start from 25 and count down 8", encouragement: "Math star! ⭐" },
        { question: "15 + 13 = ?", answer: "28", hint: "Add the tens first: 10 + 10 = 20", encouragement: "Amazing work! 🏆" },
        { question: "30 - 12 = ?", answer: "18", hint: "30 - 10 = 20, then subtract 2 more", encouragement: "You're incredible! 💪" },
        { question: "9 + 16 = ?", answer: "25", hint: "Make 10 first: 9 + 1 = 10, then add 15", encouragement: "Wonderful! 🌟" },
    ],
    "9-12": [
        { question: "8 × 7 = ?", answer: "56", hint: "8 × 7 = (8 × 5) + (8 × 2)", encouragement: "Math genius! 🧠" },
        { question: "72 ÷ 9 = ?", answer: "8", hint: "What times 9 equals 72?", encouragement: "Perfect division! 🎯" },
        { question: "24 × 3 = ?", answer: "72", hint: "(20 × 3) + (4 × 3)", encouragement: "Outstanding! 🏆" },
        { question: "56 ÷ 7 = ?", answer: "8", hint: "What times 7 equals 56?", encouragement: "Brilliant! ⭐" },
        { question: "15 × 4 = ?", answer: "60", hint: "(15 × 2) × 2 = 30 × 2", encouragement: "You're unstoppable! 🚀" },
    ],
};

export const fallbackActivities = [
    { title: "Creative Drawing", description: "Draw your dream house using only 4 colors! 🏠🎨", category: "creative" },
    { title: "Nature Walk", description: "Go outside and find 3 different shapes in nature! 🌿", category: "physical" },
    { title: "Word Hunt", description: "Find 5 things in your room that start with the letter 'S'! 🔍", category: "educational" },
    { title: "Story Time", description: "Make up a short story about a talking animal! 📖", category: "creative" },
    { title: "Kindness Quest", description: "Do something nice for a family member today! 💝", category: "social" },
];

export const fallbackDrawingPrompts = [
    { prompt: "Draw a friendly robot having breakfast! 🤖🥞", tips: ["Start with a boxy body", "Add a plate with food"] },
    { prompt: "Draw an underwater castle with fish friends! 🏰🐠", tips: ["Draw bubbles around the castle", "Add colorful coral"] },
    { prompt: "Draw a cat astronaut on the moon! 🐱🌙", tips: ["Give the cat a space helmet", "Add craters on the moon"] },
    { prompt: "Draw a tree that grows candy instead of fruit! 🍬🌳", tips: ["Make the candy wrappers colorful", "Add happy animals around it"] },
    { prompt: "Draw your favorite animal wearing a superhero cape! 🦸‍♂️", tips: ["Choose bold colors for the cape", "Add a mask too!"] },
];

export const fallbackAlphabet: Record<string, { word: string; explanation: string; activity: string; funFact: string; pronunciation: string }> = {
    A: { word: "Astronaut", explanation: "An astronaut is a person who travels to space in a rocket!", activity: "Can you pretend to be an astronaut floating in space?", funFact: "Astronauts can grow taller in space!", pronunciation: "A says 'aaa' as in Apple" },
    B: { word: "Butterfly", explanation: "A butterfly is a beautiful insect with colorful wings!", activity: "Can you flap your arms like a butterfly?", funFact: "Butterflies taste with their feet!", pronunciation: "B says 'buh' as in Ball" },
    C: { word: "Caterpillar", explanation: "A caterpillar is a fuzzy creature that turns into a butterfly!", activity: "Can you crawl like a caterpillar?", funFact: "A caterpillar has 12 eyes!", pronunciation: "C says 'kuh' as in Cat" },
    D: { word: "Dolphin", explanation: "A dolphin is a smart, friendly animal that lives in the ocean!", activity: "Can you jump like a dolphin?", funFact: "Dolphins sleep with one eye open!", pronunciation: "D says 'duh' as in Dog" },
    E: { word: "Elephant", explanation: "An elephant is the largest land animal with a long trunk!", activity: "Swing your arm like an elephant trunk!", funFact: "Elephants can't jump!", pronunciation: "E says 'eh' as in Egg" },
    F: { word: "Flamingo", explanation: "A flamingo is a tall pink bird that stands on one leg!", activity: "Try standing on one leg like a flamingo!", funFact: "Flamingos are born white, not pink!", pronunciation: "F says 'fff' as in Fish" },
    G: { word: "Giraffe", explanation: "A giraffe is the tallest animal in the world!", activity: "Stretch up tall like a giraffe!", funFact: "A giraffe's tongue is 20 inches long!", pronunciation: "G says 'guh' as in Go" },
    H: { word: "Honeybee", explanation: "A honeybee makes sweet honey and helps flowers grow!", activity: "Buzz around the room like a honeybee!", funFact: "Bees can see ultraviolet light!", pronunciation: "H says 'huh' as in Hat" },
    I: { word: "Igloo", explanation: "An igloo is a house made of snow blocks!", activity: "Build a fort with pillows — it's like an igloo!", funFact: "Inside an igloo, it can be warmer than outside!", pronunciation: "I says 'ih' as in Igloo" },
    J: { word: "Jellyfish", explanation: "A jellyfish is a sea creature that looks like a floating umbrella!", activity: "Wave your arms like jellyfish tentacles!", funFact: "Some jellyfish can glow in the dark!", pronunciation: "J says 'juh' as in Jump" },
    K: { word: "Kangaroo", explanation: "A kangaroo is an animal that hops and carries babies in a pouch!", activity: "Hop around the room like a kangaroo!", funFact: "A baby kangaroo is called a joey!", pronunciation: "K says 'kuh' as in Kite" },
    L: { word: "Ladybug", explanation: "A ladybug is a tiny red beetle with black spots!", activity: "Count the dots on an imaginary ladybug!", funFact: "Ladybugs can eat 50 bugs a day!", pronunciation: "L says 'lll' as in Lion" },
    M: { word: "Moonlight", explanation: "Moonlight is the gentle glow the moon gives us at night!", activity: "Draw a picture of the moon and stars!", funFact: "The moon doesn't make its own light — it reflects sunlight!", pronunciation: "M says 'mmm' as in Mom" },
    N: { word: "Narwhal", explanation: "A narwhal is a whale with a long horn like a unicorn!", activity: "Point your finger like a narwhal horn!", funFact: "The narwhal's horn is actually a giant tooth!", pronunciation: "N says 'nnn' as in Nose" },
    O: { word: "Octopus", explanation: "An octopus has 8 arms and lives in the ocean!", activity: "Wave all your limbs like an octopus!", funFact: "Octopuses have three hearts!", pronunciation: "O says 'aah' as in Octopus" },
    P: { word: "Penguin", explanation: "A penguin is a bird that can swim but cannot fly!", activity: "Waddle around like a penguin!", funFact: "Emperor penguins can hold their breath for 20 minutes!", pronunciation: "P says 'puh' as in Pen" },
    Q: { word: "Quokka", explanation: "A quokka is a small, smiling animal from Australia!", activity: "Give your biggest smile like a quokka!", funFact: "Quokkas are called the happiest animal on Earth!", pronunciation: "Q says 'kwuh' as in Queen" },
    R: { word: "Rainbow", explanation: "A rainbow has 7 beautiful colors that appear after rain!", activity: "Name all the colors of the rainbow!", funFact: "You can never reach the end of a rainbow!", pronunciation: "R says 'rrr' as in Run" },
    S: { word: "Starfish", explanation: "A starfish is a sea animal shaped like a star!", activity: "Spread out your arms and legs like a starfish!", funFact: "If a starfish loses an arm, it can grow a new one!", pronunciation: "S says 'sss' as in Sun" },
    T: { word: "Toucan", explanation: "A toucan is a colorful bird with a huge beak!", activity: "Make a beak with your hands!", funFact: "A toucan's beak can be one-third of its body length!", pronunciation: "T says 'tuh' as in Top" },
    U: { word: "Umbrella", explanation: "An umbrella keeps us dry when it rains!", activity: "Hold an imaginary umbrella and dance in the rain!", funFact: "Umbrellas were first used for sun protection, not rain!", pronunciation: "U says 'uh' as in Umbrella" },
    V: { word: "Volcano", explanation: "A volcano is a mountain that can erupt with hot lava!", activity: "Make an explosion sound like a volcano — BOOM!", funFact: "There are volcanoes on Mars too!", pronunciation: "V says 'vvv' as in Van" },
    W: { word: "Whale", explanation: "A whale is the biggest animal in the entire world!", activity: "Take a deep breath and blow like a whale's blowhole!", funFact: "A blue whale's heart is as big as a car!", pronunciation: "W says 'wuh' as in Water" },
    X: { word: "Xylophone", explanation: "A xylophone is a musical instrument you hit with mallets!", activity: "Pretend to play a xylophone — ding ding ding!", funFact: "Xylophones are made from wooden bars!", pronunciation: "X says 'ks' as in Fox" },
    Y: { word: "Yak", explanation: "A yak is a big, furry animal that lives in cold mountains!", activity: "Make a 'YAAA' sound like a yak!", funFact: "Yak milk is pink!", pronunciation: "Y says 'yuh' as in Yellow" },
    Z: { word: "Zebra", explanation: "A zebra has black and white stripes and looks like a horse!", activity: "Draw zigzag stripes like a zebra!", funFact: "Every zebra has unique stripes — like fingerprints!", pronunciation: "Z says 'zzz' as in Zip" },
};
