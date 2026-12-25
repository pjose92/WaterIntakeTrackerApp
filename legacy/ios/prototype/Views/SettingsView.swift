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
    @State private var showDeleteConfirmation = false
    @State private var isDeleting = false
    @State private var showChangePassword = false
    @State private var newPassword = ""
    @State private var confirmPassword = ""
    @State private var isChangingPassword = false
    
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
                                .fontWeight(.bold)
                        }
                    }
                    .listRowBackground(Color.blue)
                }
                
                Section(header: Text("Security")) {
                    Button("Change Password") {
                        showChangePassword = true
                    }
                }
                
                Section(header: Text("Account Management")) {
                    Button("Sign Out") {
                        manager.isAuthenticated = false
                        manager.sessionToken = nil
                        dismiss()
                    }
                    .foregroundColor(.blue)

                    Button(role: .destructive) {
                        showDeleteConfirmation = true
                    } label: {
                        if isDeleting {
                            ProgressView()
                        } else {
                            Text("Delete Account")
                        }
                    }
                }
            }
            .navigationTitle("Settings")
            .navigationBarItems(trailing: Button("Done") { dismiss() })
            .alert("Change Password", isPresented: $showChangePassword) {
                SecureField("New Password", text: $newPassword)
                SecureField("Confirm Password", text: $confirmPassword)
                Button("Cancel", role: .cancel) { }
                Button("Update") {
                    performPasswordChange()
                }
            } message: {
                Text("Please enter your new password below.")
            }
            .alert("Delete Account?", isPresented: $showDeleteConfirmation) {
                Button("Cancel", role: .cancel) { }
                Button("Delete Everything", role: .destructive) {
                    performAccountDeletion()
                }
            } message: {
                Text("Are you sure you want to delete your account? All your hydration history and profile data will be permanently lost. You can always sign up again in the future.")
            }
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

    func performPasswordChange() {
        guard newPassword == confirmPassword, newPassword.count >= 6 else { return }
        isChangingPassword = true
        Task {
            do {
                try await manager.changePassword(newPassword: newPassword)
                isChangingPassword = false
                newPassword = ""
                confirmPassword = ""
            } catch {
                print("Error changing password: \(error)")
                isChangingPassword = false
            }
        }
    }

    func performAccountDeletion() {
        isDeleting = true
        Task {
            do {
                try await manager.deleteAccount()
                isDeleting = false
                dismiss()
            } catch {
                print("Error deleting account: \(error)")
                isDeleting = false
            }
        }
    }
}
