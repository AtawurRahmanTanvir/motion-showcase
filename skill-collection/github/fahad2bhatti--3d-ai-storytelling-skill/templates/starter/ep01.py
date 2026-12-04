TITLE = "How Apps Are Really Made"

SCRIPT = [
    dict(
        speaker="main",
        shot="wide",
        text="Buddy, let's break down how mobile apps are really built from scratch.",
    ),
    dict(
        speaker="buddy",
        shot="buddy",
        text="Wait, you mean every app on my phone started as plain code?",
    ),
    dict(
        speaker="main",
        shot="face",
        text="Exactly. With Flutter, one codebase builds both Android and iOS apps.",
        card=dict(
            badge="STEP 01 · FRONTEND",
            title="Cross-Platform UI",
            sub="One codebase for Android & iOS",
            logos=["Flutter", "Dart"],
            ticks=["Single shared codebase", "60fps native UI", "Fast hot-reload"],
        ),
    ),
    dict(
        speaker="buddy",
        shot="buddy",
        text="And where do user accounts and messages get stored?",
    ),
    dict(
        speaker="main",
        shot="face",
        text="In a cloud or local database like Firebase, Supabase, or SQLite.",
        card=dict(
            badge="STEP 02 · BACKEND",
            title="App Databases",
            sub="Cloud sync + offline local storage",
            logos=["Firebase", "Supabase", "Sqlite"],
            ticks=["Auth & cloud storage", "Offline-first SQLite", "Real-time updates"],
        ),
    ),
    dict(
        speaker="main",
        shot="wide",
        text="Follow along for Episode 2, where we dive into databases.",
        card=dict(
            badge="EPISODE 02 NEXT",
            title="Databases Explained",
            sub="Follow for the next episode",
            logos=[],
        ),
    ),
]
