const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'src', 'components', 'ConsultationModuleFixed.jsx');
let content = fs.readFileSync(file, 'utf8');

// 1. Add states
if (!content.includes('isNewPatient')) {
  content = content.replace(
    /const \[formData, setFormData\] = useState\(\{/,
    `const [isNewPatient, setIsNewPatient] = useState(false);
  const [newPatientData, setNewPatientData] = useState({
    name: '',
    phone: '',
    date_of_birth: '',
    gender: 'M',
    address: ''
  });
  
  const [formData, setFormData] = useState({`
  );
}

// 2. Update handleSave
if (!content.includes('let currentPatientId')) {
  content = content.replace(
    /const handleSave = async \(\) => \{\s*try \{\s*if \(\!formData\.patient_id \|\| \!formData\.consultation_date\) \{[\s\S]*?return;\s*\}/,
    `const handleSave = async () => {
    try {
      let currentPatientId = formData.patient_id;

      if (isNewPatient) {
        if (!newPatientData.name || !newPatientData.phone) {
          toast.error('Veuillez remplir le nom et le téléphone du nouveau patient');
          return;
        }
        const patientResponse = await apiService.patients.create(newPatientData);
        currentPatientId = patientResponse.data.data.id;
      }

      if (!currentPatientId || !formData.consultation_date) {
        toast.error('Veuillez remplir les champs obligatoires (Patient et Date)');
        return;
      }`
  );

  content = content.replace(
    /const response = await apiService\.consultations\.update\(editingId, formData\);/,
    `const response = await apiService.consultations.update(editingId, { ...formData, patient_id: currentPatientId });`
  );

  content = content.replace(
    /const response = await apiService\.consultations\.create\(formData\);/,
    `const response = await apiService.consultations.create({ ...formData, patient_id: currentPatientId });`
  );
}

// 3. Reset form
if (!content.includes('setIsNewPatient(false)')) {
  content = content.replace(
    /setEditingId\(null\);\s*\};/,
    `setEditingId(null);
    setIsNewPatient(false);
    setNewPatientData({ name: '', phone: '', date_of_birth: '', gender: 'M', address: '' });
  };`
  );
}

// 4. Update UI
if (!content.includes('setIsNewPatient(!isNewPatient)')) {
  content = content.replace(
    /<Label htmlFor="patient" className="flex items-center gap-2 font-medium text-blue-900">[\s\S]*?<\/Label>\s*<select[\s\S]*?<\/select>/m,
    `<div className="flex justify-between items-center">
                        <Label htmlFor="patient" className="flex items-center gap-2 font-medium text-blue-900">
                          <User className="h-4 w-4" />
                          Patient <span className="text-red-500">*</span>
                        </Label>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 text-xs text-blue-600 px-2 hover:bg-blue-100"
                          onClick={() => setIsNewPatient(!isNewPatient)}
                        >
                          {isNewPatient ? "Choisir existant" : "+ Nouveau Patient"}
                        </Button>
                      </div>
                      
                      {!isNewPatient ? (
                        <select 
                          id="patient"
                          value={formData.patient_id} 
                          onChange={(e) => setFormData({...formData, patient_id: e.target.value})}
                          className="w-full h-11 px-4 rounded-lg border border-blue-200 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        >
                          <option value="">Sélectionner un patient</option>
                          {patients?.map(patient => (
                            <option key={patient.id} value={patient.id}>
                              {patient.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="space-y-3 p-3 bg-blue-50/50 rounded-lg border border-blue-200">
                          <Input 
                            placeholder="Nom complet *" 
                            value={newPatientData.name}
                            onChange={e => setNewPatientData({...newPatientData, name: e.target.value})}
                            className="bg-white"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <Input 
                              placeholder="Téléphone *" 
                              value={newPatientData.phone}
                              onChange={e => setNewPatientData({...newPatientData, phone: e.target.value})}
                              className="bg-white"
                            />
                            <select 
                              className="px-3 rounded-md border border-gray-200 bg-white"
                              value={newPatientData.gender}
                              onChange={e => setNewPatientData({...newPatientData, gender: e.target.value})}
                            >
                              <option value="M">Homme</option>
                              <option value="F">Femme</option>
                            </select>
                          </div>
                          <Input 
                            type="date"
                            placeholder="Date de naissance" 
                            value={newPatientData.date_of_birth}
                            onChange={e => setNewPatientData({...newPatientData, date_of_birth: e.target.value})}
                            className="bg-white"
                          />
                        </div>
                      )}`
  );
}

fs.writeFileSync(file, content);
console.log("ConsultationModule patched successfully!");
