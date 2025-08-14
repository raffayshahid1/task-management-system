const MemoryUser = require('./models/MemoryUser');

async function testSearch() {
  try {
    console.log('🧪 Testing MemoryUser search...');
    const memoryUser = new MemoryUser();
    
    // Test searchUsers method
    const results = await memoryUser.searchUsers('test');
    console.log('✅ Search results:', results);
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testSearch(); 