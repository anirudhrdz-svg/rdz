import SwiftUI
import EventKit
import WidgetKit
import UIKit

@main
struct ClockCalendarApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}

struct ContentView: View {
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.openURL) private var openURL
    @State private var status = EKEventStore.authorizationStatus(for: .event)

    var body: some View {
        NavigationStack {
            List {
                Section("Add the widget") {
                    step(1, "Touch and hold an empty spot on your Home Screen.")
                    step(2, "Tap Edit, then Add Widget.")
                    step(3, "Search for Clock & Calendar and pick a size.")
                }

                Section {
                    calendarAccessRow
                } header: {
                    Text("Upcoming events")
                } footer: {
                    Text("The large and Lock Screen widgets can show your next events. Nothing leaves your device.")
                }
            }
            .navigationTitle("Clock & Calendar")
        }
        .tint(Color(red: 1.00, green: 0.38, blue: 0.32))
        .onChange(of: scenePhase) { _, phase in
            guard phase == .active else { return }
            status = EKEventStore.authorizationStatus(for: .event)
            WidgetCenter.shared.reloadAllTimelines()
        }
    }

    @ViewBuilder
    private var calendarAccessRow: some View {
        if status == .fullAccess {
            Label("Calendar access granted", systemImage: "checkmark.circle.fill")
                .foregroundStyle(.green)
        } else if status == .denied || status == .restricted {
            Button {
                if let url = URL(string: UIApplication.openSettingsURLString) { openURL(url) }
            } label: {
                Label("Enable access in Settings", systemImage: "gear")
            }
        } else {
            Button {
                Task { await requestAccess() }
            } label: {
                Label("Allow Calendar Access", systemImage: "calendar.badge.plus")
            }
        }
    }

    private func step(_ number: Int, _ text: String) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 12) {
            Text("\(number)")
                .font(.system(.subheadline, design: .rounded).weight(.bold))
                .foregroundStyle(.tint)
            Text(text)
        }
    }

    private func requestAccess() async {
        _ = try? await EKEventStore().requestFullAccessToEvents()
        status = EKEventStore.authorizationStatus(for: .event)
        WidgetCenter.shared.reloadAllTimelines()
    }
}

#Preview {
    ContentView()
}
