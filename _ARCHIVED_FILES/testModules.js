// Test script for all modules with API integration
import { apiService } from '../services/api.js';

const testModules = async () => {
  console.log('🧪 Testing all modules with API integration...\n');
  
  const results = {
    prescriptions: { success: false, error: null },
    vitalSigns: { success: false, error: null },
    laboratoryTests: { success: false, error: null },
    diagnoses: { success: false, error: null },
    vaccinations: { success: false, error: null },
    inventory: { success: false, error: null },
    staff: { success: false, error: null },
    auth: { success: false, error: null }
  };

  // Test Prescriptions
  try {
    console.log('📋 Testing Prescriptions API...');
    const prescriptions = await apiService.prescriptions.getAll();
    console.log('✅ Prescriptions API works - Found:', prescriptions.data?.length || 0, 'items');
    results.prescriptions.success = true;
  } catch (error) {
    console.error('❌ Prescriptions API failed:', error.message);
    results.prescriptions.error = error.message;
  }

  // Test Vital Signs
  try {
    console.log('❤️ Testing Vital Signs API...');
    const vitalSigns = await apiService.vitalSigns.getAll();
    console.log('✅ Vital Signs API works - Found:', vitalSigns.data?.length || 0, 'items');
    results.vitalSigns.success = true;
  } catch (error) {
    console.error('❌ Vital Signs API failed:', error.message);
    results.vitalSigns.error = error.message;
  }

  // Test Laboratory Tests
  try {
    console.log('🔬 Testing Laboratory Tests API...');
    const labTests = await apiService.laboratoryTests.getAll();
    console.log('✅ Laboratory Tests API works - Found:', labTests.data?.length || 0, 'items');
    results.laboratoryTests.success = true;
  } catch (error) {
    console.error('❌ Laboratory Tests API failed:', error.message);
    results.laboratoryTests.error = error.message;
  }

  // Test Diagnoses
  try {
    console.log('🩺 Testing Diagnoses API...');
    const diagnoses = await apiService.diagnoses.getAll();
    console.log('✅ Diagnoses API works - Found:', diagnoses.data?.length || 0, 'items');
    results.diagnoses.success = true;
  } catch (error) {
    console.error('❌ Diagnoses API failed:', error.message);
    results.diagnoses.error = error.message;
  }

  // Test Vaccinations
  try {
    console.log('💉 Testing Vaccinations API...');
    const vaccinations = await apiService.vaccinations.getAll();
    console.log('✅ Vaccinations API works - Found:', vaccinations.data?.length || 0, 'items');
    results.vaccinations.success = true;
  } catch (error) {
    console.error('❌ Vaccinations API failed:', error.message);
    results.vaccinations.error = error.message;
  }

  // Test Inventory
  try {
    console.log('📦 Testing Inventory API...');
    const inventory = await apiService.inventory.getAll();
    console.log('✅ Inventory API works - Found:', inventory.data?.length || 0, 'items');
    results.inventory.success = true;
  } catch (error) {
    console.error('❌ Inventory API failed:', error.message);
    results.inventory.error = error.message;
  }

  // Test Staff
  try {
    console.log('👥 Testing Staff API...');
    const staff = await apiService.staff.getAll();
    console.log('✅ Staff API works - Found:', staff.data?.length || 0, 'items');
    results.staff.success = true;
  } catch (error) {
    console.error('❌ Staff API failed:', error.message);
    results.staff.error = error.message;
  }

  // Test Authentication endpoints (without actual login)
  try {
    console.log('🔐 Testing Auth API endpoints...');
    
    // Test login endpoint (will fail with wrong credentials but should respond)
    try {
      await apiService.auth.login('test@example.com', 'wrongpassword');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Auth login endpoint responds correctly (401 for wrong credentials)');
        results.auth.success = true;
      } else {
        throw error;
      }
    }
  } catch (error) {
    console.error('❌ Auth API failed:', error.message);
    results.auth.error = error.message;
  }

  // Summary
  console.log('\n📊 Test Results Summary:');
  console.log('================================');
  
  const successCount = Object.values(results).filter(r => r.success).length;
  const totalCount = Object.keys(results).length;
  
  Object.entries(results).forEach(([module, result]) => {
    const icon = result.success ? '✅' : '❌';
    const error = result.error ? ` (${result.error})` : '';
    console.log(`${icon} ${module.charAt(0).toUpperCase() + module.slice(1)}${error}`);
  });
  
  console.log('\n🎯 Overall Success Rate:', `${successCount}/${totalCount} (${Math.round(successCount/totalCount * 100)}%)`);
  
  if (successCount === totalCount) {
    console.log('🎉 All modules are working correctly!');
  } else {
    console.log('⚠️  Some modules need attention. Check the errors above.');
  }
  
  return results;
};

export { testModules };

// Auto-run tests if this file is executed directly
if (typeof window === 'undefined') {
  testModules().catch(console.error);
}
