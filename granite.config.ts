import { appsInToss } from '@apps-in-toss/framework/plugins';
import { defineConfig } from '@granite-js/react-native/config';

export default defineConfig({
  scheme: 'intoss',
  appName: 'cutybox',
  plugins: [
    appsInToss({
      brand: {
        displayName: '큐티박스', // 화면에 노출될 앱의 한글 이름으로 바꿔주세요.
        primaryColor: '#FF6B9D', // 화면에 노출될 앱의 기본 색상으로 바꿔주세요.
        icon: ' ', // 화면에 노출될 앱의 아이콘 이미지 주소로 바꿔주세요.
      },
        permissions: [
      { name: 'photos', access: 'read' },
      ],

    }),
    
  ],
});
