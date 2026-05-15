import { createRoute } from '@granite-js/react-native';
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import { supabase } from '../lib/supabase';
import { GROQ_API_KEY } from '../lib/config';
import { Storage } from '@apps-in-toss/framework';

export const Route = createRoute('/result', {
  component: Page,
});

function Page() {
  const navigation = Route.useNavigation();
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [aiText, setAiText] = useState<string>('🐾 오늘의 귀여움을 불러오는 중...');
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState(0);

  useEffect(() => {
    Storage.getItem('tickets').then((val) => {
      setTickets(Number(val ?? 0));
    });
    supabase
      .from('photos')
      .select('image_url')
      .eq('approved',true)
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (data && data.length > 0) {
          const random = data[Math.floor(Math.random() * data.length)];
          setPhotoUrl(random?.image_url ?? null);
        }
        setLoading(false);
        fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${GROQ_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'llama-3.1-8b-instant',
            max_tokens: 100,
            messages: [
              { role: 'system', content: '너는 한국어로만 대답하는 귀여운 운세 봇이야. 반드시 한국어로만 짧게 한 문장으로 답해.' },
              { role: 'user', content: '귀여운 사진에 어울리는 오늘의 운세를 한 문장으로 말해줘. 이모지 포함해서.' }
            ],
          }),
        })
        .then(r => r.json() as Promise<any>)
        .then((d) => {
          const content = d.choices?.[0]?.message?.content ?? '오늘도 귀여운 하루 보내세요 🐾';
          setAiText(content.split('\n')[0] ?? '오늘도 귀여운 하루 보내세요 🐾');
        })
        .catch(() => setAiText('오늘도 귀여운 하루 보내세요 🐾'));
      });
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#FFF5F7', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Text style={{ fontSize: 48, marginBottom: 8 }}>🎁</Text>
      <Text style={{ fontSize: 26, fontWeight: 'bold', color: '#E75480', marginBottom: 24 }}>오늘의 귀여움!</Text>
      <View style={{ width: 240, height: 240, borderRadius: 24, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
        {loading ? (
          <ActivityIndicator color="#FF6B9D" size="large" />
        ) : photoUrl ? (
          <Image source={{ uri: photoUrl }} style={{ width: '100%', height: '100%', borderRadius: 24 }} />
        ) : (
          <Text style={{ fontSize: 80 }}>🐾</Text>
        )}
      </View>
      <Text style={{ fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 32 }}>{aiText}</Text>
      <TouchableOpacity
        style={{ backgroundColor: tickets <= 0 ? '#ddd' : '#FF6B9D', paddingVertical: 16, paddingHorizontal: 40, borderRadius: 50, marginBottom: 12 }}
        onPress={() => {
          Storage.getItem('tickets').then((val) => {
            const current = Number(val ?? 0);
            if (current <= 0) {
              Alert.alert('뽑기 횟수 부족 😢', '사진을 올려서 횟수를 채워주세요! 📸');
              return;
            }
            const newCount = current - 1;
            setTickets(newCount);
            void Storage.setItem('tickets', String(newCount));
            setLoading(true);
            setAiText('🐾 오늘의 귀여움을 불러오는 중...');
            supabase.from('photos').select('image_url').eq('approved',true).order('created_at', { ascending: false }).limit(50).then(({ data }) => {
              if (data && data.length > 0) {
                const random = data[Math.floor(Math.random() * data.length)];
                setPhotoUrl(random?.image_url ?? null);
              }
              setLoading(false);
              fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${GROQ_API_KEY}`,
                },
                body: JSON.stringify({
                  model: 'llama-3.1-8b-instant',
                  max_tokens: 100,
                  messages: [
                    { role: 'system', content: '너는 한국어로만 대답하는 귀여운 운세 봇이야. 반드시 한국어로만 짧게 한 문장으로 답해.' },
                    { role: 'user', content: '귀여운 사진에 어울리는 오늘의 운세를 한 문장으로 말해줘. 이모지 포함해서.' }
                  ],
                }),
              })
              .then(r => r.json() as Promise<any>)
              .then((d) => {
                const content = d.choices?.[0]?.message?.content ?? '오늘도 귀여운 하루 보내세요 🐾';
                setAiText(content.split('\n')[0] ?? '오늘도 귀여운 하루 보내세요 🐾');
              })
              .catch(() => setAiText('오늘도 귀여운 하루 보내세요 🐾'));
            });
          });
        }}
      >
        <Text style={{ color: 'white', fontSize: 16, fontWeight: 'bold' }}>
          {tickets <= 0 ? '횟수 부족 😢' : '🎰 한 번 더 뽑기'}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={{ paddingVertical: 12 }}
        onPress={() => navigation.goBack()}
      >
        <Text style={{ color: '#999', fontSize: 15 }}>← 돌아가기</Text>
      </TouchableOpacity>
    </View>
  );
}