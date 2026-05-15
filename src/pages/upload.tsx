import { createRoute } from '@granite-js/react-native';
import React, { useState } from 'react';
import { Storage } from '@apps-in-toss/framework';
import { StyleSheet, View, Text, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { supabase } from '../lib/supabase';
import { fetchAlbumPhotos, FetchAlbumPhotosPermissionError } from '@apps-in-toss/framework';
import { decode } from 'base64-arraybuffer';



export const Route = createRoute('/upload', {
  component: Page,
});

function Page() {
  const navigation = Route.useNavigation();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const pickImage = async () => {
    try {
      console.log('사진 선택 시작');
      const photos = await (fetchAlbumPhotos as any)({
        base64: true,
        maxWidth: 800,
        maxCount: 1,
      });
      console.log('photos:', JSON.stringify(photos));
      if (photos.length > 0 && photos[0]?.dataUri) {
        const uri = `data:image/jpeg;base64,${photos[0].dataUri}`;
        setImageUri(uri);
      }
    } catch (error) {
      console.log('에러:', error);
      if (error instanceof FetchAlbumPhotosPermissionError) {
        Alert.alert('권한 필요', '사진첩 접근 권한이 필요해요');
      }
    }
  };
  const uploadImage = async () => {
    if (!imageUri) return;
    setUploading(true);

    try {
      const base64Data = imageUri.split(',')[1];
      if (!base64Data) return;

      const fileName = `photo_${Date.now()}.jpg`;

      // base64를 직접 업로드
      const { error } = await supabase.storage
        .from('photos')
        .upload(fileName, decode(base64Data), {
          contentType: 'image/jpeg',
        });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('photos')
        .getPublicUrl(fileName);

      await supabase.from('photos').insert({
        image_url: urlData.publicUrl,
        uploaded_by: 'anonymous',
      });

      Alert.alert('🎉 업로드 완료!', '뽑기 횟수 +1 획득!', [
        { text: '확인', onPress: () => navigation.goBack() }
      ]);
      const current = await Storage.getItem('tickets');
      const newCount = (Number(current ?? 3) + 1);
      await Storage.setItem('tickets', String(newCount));
    } catch (e: any) {
      console.log('업로드 에러:', e?.message, JSON.stringify(e));
      Alert.alert('오류', e?.message ?? '업로드에 실패했어요 ㅜㅜ');
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📸 사진 올리기</Text>
      <Text style={styles.subtitle}>귀여운 사진을 올리면{'\n'}뽑기 횟수 +1 획득!</Text>
      <View style={{ backgroundColor: '#FFF0F5', borderRadius: 12, padding: 16, marginBottom: 24, width: '100%' }}>
        <Text style={{ fontSize: 13, color: '#E75480', fontWeight: 'bold', marginBottom: 4 }}>⚠️ 업로드 전 꼭 읽어주세요!</Text>
        <Text style={{ fontSize: 12, color: '#999', lineHeight: 20 }}>
          • 올린 사진은 다른 사용자에게 공개될 수 있어요{'\n'}
          • 타인이 불쾌함을 느낄 수 있는 사진은 삼가주세요{'\n'}
          • 부적절한 사진은 운영자 검토 후 삭제될 수 있어요{'\n'}
          • 전체 이용가에 맞는 귀여운 사진만 올려주세요 🐾
        </Text>
      </View>
      <TouchableOpacity style={styles.uploadBox} onPress={pickImage}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.previewImage} />
        ) : (
          <>
            <Text style={styles.uploadIcon}>🐾</Text>
            <Text style={styles.uploadText}>사진 선택하기</Text>
          </>
        )}
      </TouchableOpacity>

      {imageUri && (
        <TouchableOpacity
          style={[styles.submitButton, uploading && styles.submitButtonDisabled]}
          onPress={uploadImage}
          disabled={uploading}
        >
          {uploading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.submitButtonText}>✨ 업로드하기</Text>
          )}
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text style={styles.backButtonText}>← 돌아가기</Text>
      </TouchableOpacity>
    </View>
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
    fontSize: 28,
    fontWeight: 'bold',
    color: '#E75480',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#999',
    marginBottom: 40,
    textAlign: 'center',
    lineHeight: 24,
  },
  uploadBox: {
    width: 200,
    height: 200,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#FF6B9D',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    backgroundColor: 'white',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
  },
  uploadIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  uploadText: {
    fontSize: 15,
    color: '#FF6B9D',
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#FF6B9D',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 50,
    marginBottom: 16,
  },
  submitButtonDisabled: {
    backgroundColor: '#ddd',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  backButtonText: {
    color: '#999',
    fontSize: 15,
  },
});