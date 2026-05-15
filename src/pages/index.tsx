import { createRoute } from '@granite-js/react-native';
import React, { useState } from 'react';
import { Storage } from '@apps-in-toss/framework';
import { StyleSheet, View, Text, TouchableOpacity, Image, ScrollView ,Alert} from 'react-native';


export const Route = createRoute('/', {
  component: Page,
});

function Page() {
  const navigation = Route.useNavigation();
  const [tickets, setTickets] = useState(3);

  // 앱 시작시 저장된 횟수 불러오기
  React.useEffect(() => {
    const loadTickets = () => {
      Storage.getItem('tickets').then((val) => {
        if (val !== null) setTickets(Number(val));
      });
    };

    loadTickets();
    const unsubscribe = navigation.addListener('focus', loadTickets);
    return unsubscribe;
  }, [navigation]);
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* 헤더 */}
      <Text style={styles.title}>🎁 큐티박스</Text>
      <Text style={styles.subtitle}>귀여운 사진을 올리고, 뽑아보세요!</Text>

      {/* 뽑기 횟수 */}
      <View style={styles.ticketBox}>
        <Text style={styles.ticketLabel}>🎟️ 남은 뽑기 횟수</Text>
        <Text style={styles.ticketCount}>{tickets}회</Text>
      </View>

      {/* 뽑기 버튼 */}
      <TouchableOpacity
        style={[styles.drawButton, tickets === 0 && styles.drawButtonDisabled]}
        onPress={() => {
          if (tickets <= 0) {
            Alert.alert('뽑기 횟수 부족! 😢', '사진을 올려서 횟수를 채워주세요! 📸');
            return;
          }
          const newCount = tickets - 1;
          setTickets(newCount);
          void Storage.setItem('tickets', String(newCount));
          navigation.navigate('/result');
        }}
        disabled={tickets === 0}
      >
        <Text style={styles.drawButtonText}>🐾 귀여움 뽑기!</Text>
      </TouchableOpacity>

      {/* 업로드 버튼 */}
      <TouchableOpacity
        style={styles.uploadButton}
        onPress={() => navigation.navigate('/upload')}
      >
        <Text style={styles.uploadButtonText}>📸 사진 올리기 (+1회)</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F7',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#E75480',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#999',
    marginBottom: 40,
    textAlign: 'center',
  },
  ticketBox: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    width: '100%',
    marginBottom: 32,
    shadowColor: '#FFB6C1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  ticketLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
  },
  ticketCount: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#E75480',
  },
  drawButton: {
    backgroundColor: '#FF6B9D',
    paddingVertical: 18,
    paddingHorizontal: 48,
    borderRadius: 50,
    marginBottom: 16,
    shadowColor: '#FF6B9D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  drawButtonDisabled: {
    backgroundColor: '#ddd',
    shadowOpacity: 0,
  },
  drawButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  uploadButton: {
    borderWidth: 2,
    borderColor: '#FF6B9D',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 50,
  },
  uploadButtonText: {
    color: '#FF6B9D',
    fontSize: 16,
    fontWeight: '600',
  },
});