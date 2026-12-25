import SwiftUI
import Charts

struct DashboardView: View {
    @StateObject private var manager = SupabaseManager.shared
    @State private var profile: UserProfile?
    @State private var entries: [WaterEntry] = []
    @State private var isLoading = true
    @State private var showSettings = false
    
    var body: some View {
        NavigationView {
            ZStack {
                Color(.systemBackground).ignoresSafeArea()
                
                if isLoading {
                    ProgressView("Loading hydration data...")
                } else {
                    ScrollView {
                        VStack(spacing: 24) {
                            headerView
                            
                            progressCircleView
                            
                            quickAddGrid
                            
                            recentEntriesSection
                            
                            weeklyChartView
                        }
                        .padding()
                    }
                    .refreshable {
                        loadData()
                    }
                }
            }
            .navigationTitle("HydroTracker")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button(action: { showSettings.toggle() }) {
                        Image(systemName: "gearshape.fill")
                            .foregroundColor(.blue)
                    }
                }
                ToolbarItem(placement: .navigationBarLeading) {
                    NavigationLink(destination: HistoryView(entries: entries, unitLabel: unitLabel, conversion: convertFromCups)) {
                        Image(systemName: "clock.fill")
                            .foregroundColor(.blue)
                    }
                }
            }
            .onAppear {
                loadData()
            }
            .sheet(isPresented: $showSettings) {
                if let profile = profile {
                    SettingsView(profile: .constant(profile))
                }
            }
        }
    }
    
    private var headerView: some View {
        HStack {
            VStack(alignment: .leading) {
                Text("Today's Progress")
                    .font(.headline)
                    .foregroundColor(.secondary)
                Text("\(Int(calculateStats().percentage))%")
                    .font(.system(size: 34, weight: .bold, design: .rounded))
                    .foregroundColor(.blue)
            }
            Spacer()
            Image(systemName: "drop.fill")
                .font(.system(size: 40))
                .foregroundColor(.blue)
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .cornerRadius(20)
    }
    
    private var progressCircleView: some View {
        ZStack {
            Circle()
                .stroke(Color.blue.opacity(0.1), lineWidth: 25)
            
            Circle()
                .trim(from: 0, to: CGFloat(calculateStats().progress))
                .stroke(
                    LinearGradient(colors: [.blue, .cyan], startPoint: .top, endPoint: .bottom),
                    style: StrokeStyle(lineWidth: 25, lineCap: .round)
                )
                .rotationEffect(.degrees(-90))
                .animation(.spring(), value: calculateStats().progress)
            
            VStack {
                Text("\(String(format: "%.1f", convertFromCups(calculateStats().current)))")
                    .font(.system(size: 48, weight: .bold, design: .rounded))
                Text(unitLabel)
                    .font(.headline)
                    .foregroundColor(.secondary)
            }
        }
        .frame(height: 260)
        .padding(.vertical)
    }
    
    private var quickAddGrid: some View {
        HStack(spacing: 15) {
            ForEach(managerPresets, id: \.self) { amount in
                Button(action: { logWater(amount) }) {
                    VStack {
                        Text("+\(String(format: "%.0f", convertFromCups(amount)))")
                            .font(.headline)
                        Text(unitLabel)
                            .font(.caption)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 15)
                    .background(Color.blue.opacity(0.1))
                    .foregroundColor(.blue)
                    .cornerRadius(15)
                }
            }
        }
    }

    private var recentEntriesSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Recent Entries")
                .font(.headline)
            
            if recentEntries.isEmpty {
                Text("No entries yet today")
                    .foregroundColor(.secondary)
                    .padding()
            } else {
                ForEach(recentEntries) { entry in
                    HStack {
                        Image(systemName: "drop.fill")
                            .foregroundColor(.blue)
                        Text("\(String(format: "%.1f", convertFromCups(entry.amount))) \(unitLabel)")
                        Spacer()
                        Text(formatTime(entry.timestamp))
                            .font(.caption)
                            .foregroundColor(.secondary)
                    }
                    .padding()
                    .background(Color(.secondarySystemBackground))
                    .cornerRadius(12)
                }
            }
        }
    }
    
    private var weeklyChartView: some View {
        VStack(alignment: .leading) {
            Text("Last 7 Days")
                .font(.headline)
                .padding(.bottom, 10)
            
            Chart {
                ForEach(weeklyData, id: \.day) { data in
                    BarMark(
                        x: .value("Day", data.day),
                        y: .value("Water", data.amount)
                    )
                    .foregroundStyle(Color.blue.gradient)
                    .cornerRadius(4)
                }
                
                RuleMark(y: .value("Goal", convertFromCups(goalCups)))
                    .lineStyle(StrokeStyle(lineWidth: 2, dash: [5]))
                    .foregroundStyle(.green)
            }
            .frame(height: 200)
        }
        .padding()
        .background(Color(.secondarySystemBackground))
        .cornerRadius(20)
    }
    
    // Helper Logics
    private func loadData() {
        Task {
            do {
                self.profile = try await manager.fetchProfile()
                self.entries = try await manager.fetchEntries()
                self.isLoading = false
            } catch {
                print("Error loading: \(error)")
            }
        }
    }
    
    private func logWater(_ cups: Double) {
        Task {
            do {
                try await manager.addEntry(amount: cups)
                loadData()
            } catch {
                print("Error logging water: \(error)")
            }
        }
    }
    
    private func calculateStats() -> HydrationStats {
        let todayStart = Calendar.current.startOfDay(for: Date()).timeIntervalSince1970 * 1000
        let todayTotal = entries.filter { $0.timestamp >= todayStart }.reduce(0) { $0 + $1.amount }
        let goal = goalCups
        return HydrationStats(current: todayTotal, goal: goal, percentage: (todayTotal / goal) * 100)
    }
    
    private var recentEntries: [WaterEntry] {
        let todayStart = Calendar.current.startOfDay(for: Date()).timeIntervalSince1970 * 1000
        return entries
            .filter { $0.timestamp >= todayStart }
            .sorted { $0.timestamp > $1.timestamp }
            .prefix(3)
            .map { $0 }
    }
    
    private var weeklyData: [(day: String, amount: Double)] {
        let calendar = Calendar.current
        let today = calendar.startOfDay(for: Date())
        let df = DateFormatter()
        df.dateFormat = "E"
        
        return (0..<7).reversed().map { dayOffset in
            let date = calendar.date(byAdding: .day, value: -dayOffset, to: today)!
            let dayStart = date.timeIntervalSince1970 * 1000
            let dayEnd = calendar.date(byAdding: .day, value: 1, to: date)!.timeIntervalSince1970 * 1000
            
            let total = entries
                .filter { $0.timestamp >= dayStart && $0.timestamp < dayEnd }
                .reduce(0) { $0 + $1.amount }
                
            return (day: df.string(from: date), amount: convertFromCups(total))
        }
    }
    
    private func formatTime(_ timestamp: Double) -> String {
        let date = Date(timeIntervalSince1970: timestamp / 1000)
        let df = DateFormatter()
        df.timeStyle = .short
        return df.string(from: date)
    }
    
    private var goalCups: Double {
        profile?.customGoal ?? (profile?.gender == "male" ? 15.5 : 11.5)
    }
    
    private var unitLabel: String {
        profile?.unit ?? "cups"
    }
    
    private var managerPresets: [Double] {
        profile?.presets ?? [1.0, 2.0, 4.0]
    }
    
    private func convertFromCups(_ cups: Double) -> Double {
        switch profile?.unit {
        case "oz": return cups * 8
        case "liters": return cups * 0.24
        default: return cups
        }
    }
}
