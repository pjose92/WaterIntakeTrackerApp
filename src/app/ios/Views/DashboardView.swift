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
            Z OceanBackground {
                ScrollView {
                    VStack(spacing: 24) {
                        // Progress Header
                        headerView
                        
                        // Main Progress Circle
                        progressCircleView
                        
                        // Quick Actions
                        quickAddGrid
                        
                        // Recent History
                        recentEntriesList
                        
                        // Weekly Chart
                        weeklyChartView
                    }
                    .padding()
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
            }
            .onAppear {
                loadData()
            }
            .sheet(isPresented: $showSettings) {
                SettingsView(profile: $profile)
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
                .trim(from: 0, to: calculateStats().progress)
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
            try? await manager.addEntry(amount: cups)
            loadData()
        }
    }
    
    private func calculateStats() -> HydrationStats {
        let today = Calendar.current.startOfDay(for: Date()).timeIntervalSince1970 * 1000
        let todayTotal = entries.filter { $0.timestamp >= today }.reduce(0) { $0 + $1.amount }
        let goal = goalCups
        return HydrationStats(current: todayTotal, goal: goal, percentage: (todayTotal / goal) * 100)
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

struct OceanBackground<Content: View>: View {
    let content: Content
    init(@ViewBuilder content: () -> Content) { self.content = content() }
    var body: some View {
        ZStack {
            Color(.systemBackground).ignoresSafeArea()
            content
        }
    }
}
