TITLE = "Publishing on the Play Store"

SCRIPT = [
    dict(speaker="buddy", shot="wide",
         text="Fahad. My app is ready. How do I publish it on the Play Store?"),
    dict(speaker="fahad", shot="face",
         text="First, go to Google Play Console and buy a developer account. Twenty-five dollars. One-time payment.",
         card=dict(
             title="Play Console Account",
             sub="$25 One-Time Registration Fee",
             logos=["Googleplay"],
             visual="checkout",
             badge="STEP 01 · ACCOUNT",
             ticks=["Open Google Play Console", "Pay $25 one-time fee", "Lifetime developer access"]
         )),
    dict(speaker="buddy", shot="buddy",
         text="Just pay and upload?"),
    dict(speaker="fahad", shot="face",
         text="Next, set up your developer account, complete your profile, and choose your developer or organization name.",
         card=dict(
             title="Profile & Organization",
             sub="Set up your public store identity",
             logos=["Google"],
             visual="profile",
             badge="STEP 02 · IDENTITY",
             ticks=["Configure developer account", "Complete developer profile", "Set Organization / Dev Name"]
         )),
    dict(speaker="buddy", shot="buddy",
         text="Okay, profile done. Now upload the APK?"),
    dict(speaker="fahad", shot="face",
         text="Never an APK. Set up your app inside Play Console and upload an AAB. An Android App Bundle.",
         card=dict(
             title="Upload AAB Bundle",
             sub="Play Console requires .AAB, not .APK",
             logos=["Android", "Googleplay"],
             visual="aab",
             badge="STEP 03 · APP BUILD",
             ticks=["Create app in Play Console", "Reject old .APK format", "Upload signed .AAB bundle"]
         )),
    dict(speaker="buddy", shot="buddy",
         text="AAB uploaded. What's next?"),
    dict(speaker="fahad", shot="face",
         text="App declarations. Does it have payments? Does it show ads? And what is the age rating?",
         card=dict(
             title="App Declarations",
             sub="Configure policies based on your app",
             logos=["Googleplay"],
             visual="checklist",
             badge="STEP 04 · COMPLIANCE",
             ticks=["Payments & in-app purchases", "Ads declaration (AdMob / none)", "Content & Age Rating questionnaire"]
         )),
    dict(speaker="buddy", shot="buddy",
         text="Now can we go public?"),
    dict(speaker="fahad", shot="face",
         text="First, verify your identity. Then run fourteen days of closed testing with twelve real testers.",
         card=dict(
             title="Verify & Closed Test",
             sub="Mandatory rule for new personal accounts",
             logos=["Android"],
             visual="testers",
             badge="STEP 05 · TESTING",
             ticks=["Complete ID verification", "12 testers opted-in", "14 consecutive days of testing"]
         )),
    dict(speaker="buddy", shot="buddy",
         text="Twelve testers for fourteen days?!"),
    dict(speaker="fahad", shot="face",
         text="Yep. Once fourteen days pass, fill out the production access form and submit your app for review.",
         card=dict(
             title="Form & Google Review",
             sub="Final approval before public launch",
             logos=["Googleplay"],
             visual="launch",
             badge="STEP 06 · LAUNCH",
             ticks=["Submit Production access form", "Pass Google Play app review", "Publish live to the world!"]
         )),
    dict(speaker="buddy", shot="buddy",
         text="And after review?"),
    dict(speaker="fahad", shot="wide",
         text="Approved. Hit publish, and your app is live worldwide. Next episode: how free apps make money.",
         card=dict(
             title="Live on Play Store!",
             sub="Next: Episode 04 · App Monetization",
             logos=["Googleplay"],
             badge="EPISODE 04 NEXT"
         )),
]
