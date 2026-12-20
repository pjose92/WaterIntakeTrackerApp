import SwiftUI

struct SettingsView: View {
    @Binding var profile: UserProfile?
    @Environment(\.dismiss) var dismiss
    @StateObject private var manager = SupabaseManager.shared
    
    @State private var selectedGender: String = "female"
    @State private var selectedUnit: WaterUnit = .cups
    @State private var customGoal: String = ""
    @State private var reminderInterval: Int = 60
    @State private var phoneNumber: String = ""
    @State private var isSaving = false
    
    var body: some View {
        NavigationView {
            Form {
                Section(header: Text("Personal Profile")) {
                    Picker("Gender", selection: $selectedGender) {
                        Text("Male").tag("male")
                        Text("Female").tag("female")
                        Text("Other").tag("other")
                    }
                    
                    Picker("Measurement Unit", selection: $selectedUnit) {
                        ForEach(WaterUnit.allCases, id: \.self) { unit in
                            Text(unit.label).tag(unit)
                        }
                    }
                }
                
                Section(header: Text("Hydration Goal")) {
                    HStack {
                        Text("Daily Goal (\(selectedUnit.label))")
                        Spacer()
                        TextField("Amount", text: $customGoal)
                            .keyboardType(.decimalPad)
                            .multilineTextAlignment(.trailing)
                    }
                    
                    Text("Recommended: \(selectedGender == "male" ? "15.5" : "11.5") cups")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
                
                Section(header: Text("Reminders")) {
                    Stepper("Every \(reminderInterval) minutes", value: $reminderInterval, in: 15...240, step: 15)
                    
                    TextField("Phone Number (for SMS)", text: $phoneNumber)
                        .keyboardType(.phonePad)
                }
                
                Section {
                    Button(action: saveSettings) {
                        if isSaving {
                            ProgressView()
                        } else {
                            Text("Save Changes")
                                .frame(maxWidth: .infinity)
                                .foregroundColor(.white)
                        }
                    }
                    .listRowBackground(Color.blue)
                }
                
                Section {
                    Button("Sign Out", role: .destructive) {
                        manager.isAuthenticated = false
                        manager.sessionToken = nil
                        dismiss()
                    }
                }
            }
            .navigationTitle("Settings")
            .navigationBarItems(trailing: Button("Done") { dismiss() })
            .onAppear {
                if let p = profile {
                    selectedGender = p.gender
                    selectedUnit = WaterUnit(rawValue: p.unit) ?? .cups
                    reminderInterval = p.reminderInterval
                    phoneNumber = p.phoneNumber ?? ""
                    if let goal = p.customGoal {
                        customGoal = "\(goal)"
                    }
                }
            }
        }
    }
    
    func saveSettings() {
        isSaving = true
        let updatedProfile: [String: Any] = [
            "gender": selectedGender,
            "unit": selectedUnit.rawValue,
            "reminderInterval": reminderInterval,
            "phoneNumber": phoneNumber,
            "customGoal": Double(customGoal) ?? (selectedGender == "male" ? 15.5 : 11.5)
        ]
        
        Task {
            do {
                try await manager.updateProfile(profile: updatedProfile)
                isSaving = false
                dismiss()
            } catch {
                print("Error saving: \(error)")
                isSaving = false
            }
        }
    }
}
