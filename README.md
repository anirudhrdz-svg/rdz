# Clock & Calendar Widget

> **Also in this repository:** `nestforlives/`, a redesign of nestforlives.com (static front end, WordPress kept as CMS) — see [nestforlives/README.md](nestforlives/README.md). And `threebyeva/`, a redesign of threebyeva.com.

An iOS 17+ WidgetKit widget that shows the time, the date and this month's calendar over a photo background.

| Size | Shows |
|---|---|
| Small | Weekday, time, date, current week |
| Medium | Time and date on the left, month grid on the right, next event |
| Large | Time, full month, next two events |
| Lock Screen | Circular date, rectangular date + next event, inline date |

To keep the time and date readable on a busy photo, the widget uses dark gradient scrims behind the text, white text with a soft shadow, and dark translucent panels behind the calendar. It follows the user's 12/24-hour setting and their locale's first day of the week. The clock updates every minute: one timeline holds 60 entries and refreshes once an hour.

## No Mac? Use the free Scriptable version

`scriptable/ClockCalendar.js` has the same design and runs in [Scriptable](https://apps.apple.com/app/scriptable/id1405459188), a free iPhone app with no account or ads. Setup steps are at the top of the file. The script makes no network requests: your photo and calendar stay on the phone. iOS decides how often it refreshes, so the clock can lag by a few minutes.

## Add your background photo

Save the image as `Widget/Assets.xcassets/WidgetBackground.imageset/background.jpg`.

Keep it around 1200 px on the long side. Widgets have a small memory limit, and a full-resolution photo can stop the widget from rendering.

## Build

1. Install [XcodeGen](https://github.com/yonaskolb/XcodeGen) with `brew install xcodegen`.
2. From this folder, run `xcodegen` to generate `ClockCalendar.xcodeproj`.
3. Open the project. In **Signing & Capabilities**, choose your team for both targets and change the bundle IDs from `com.example…` to your own.
4. Run the **ClockCalendar** app on your device or simulator. To show events in the widget, tap **Allow Calendar Access**.
5. Add the widget from the Home Screen widget gallery.

If you'd rather not use XcodeGen, create a new iOS App project in Xcode and add a **Widget Extension** target. Copy `App/` into the app target and `Widget/` into the extension. Then add `NSCalendarsFullAccessUsageDescription` to both Info.plists.

## Structure

```
App/ClockCalendarApp.swift          Host app: setup steps + calendar permission
Widget/ClockCalendarWidget.swift    Widget definition, family switch, previews
Widget/ClockProvider.swift          Per-minute timeline
Widget/Model/ClockEntry.swift       Entry + EventKit loading
Widget/Views/Components.swift       Theme, background, clock, month grid, rows
Widget/Views/HomeScreenViews.swift  Small / medium / large layouts
Widget/Views/LockScreenViews.swift  Lock Screen accessories
```
