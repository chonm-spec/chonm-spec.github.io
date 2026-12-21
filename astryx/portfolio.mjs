// 사이트 전체의 색 · 글꼴 · 모서리 · 버튼 크기. 여기를 고치고 `npm run build`를 하면 모든 부품에 한 번에 반영됨.
// 색은 [밝은 섹션(이력서 · 플레이경험), 어두운 섹션(나머지)] 순서.
import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';

const font = 'Freesentation, sans-serif';

export const portfolioTheme = defineTheme({
  name: 'portfolio',
  extends: neutralTheme,
  tokens: {
    // 포인트 블루: 강조 글자
    '--color-text-accent': ['#2563eb', '#60A5FA'],
    // 주 버튼 바탕과 그 위 글자
    '--color-accent': ['#111111', '#ffffff'],
    '--color-on-accent': ['#ffffff', '#000000'],
    // 글자
    '--color-text-primary': ['#111111', '#ffffff'],
    '--color-text-secondary': ['#444444', '#b0b0b0'],
    // 바탕 · 카드 · 선
    '--color-background-body': ['#ffffff', '#000000'],
    '--color-background-card': ['#f5f5f5', '#111111'],
    '--color-background-muted': ['#ececec', '#181818'], // 팝업 안 카드
    '--color-border': ['rgba(0, 0, 0, .12)', 'rgba(255, 255, 255, .14)'],
    '--color-border-emphasized': ['rgba(0, 0, 0, .3)', 'rgba(255, 255, 255, .35)'],
    // 모서리: 카드 14px, 배지 · 작은 부품 8px
    '--radius-container': '14px',
    '--radius-inner': '8px',
    // 글꼴: Freesentation은 300 · 600 · 800 세 굵기만 있음
    '--font-family-body': font,
    '--font-family-heading': font,
    '--font-weight-normal': '300',
    '--font-weight-medium': '600',
    '--font-weight-semibold': '600',
    '--font-weight-bold': '800',
    // 버튼 높이 (작은 태그는 sm, 큰 태그는 md에서 8px을 뺀 높이)
    '--size-element-sm': '32px',
    '--size-element-md': '44px',
    '--size-element-lg': '52px',
  },
  components: {
    button: {
      base: {borderRadius: '9999px'},
      'variant:secondary': {borderWidth: '1px', borderStyle: 'solid', borderColor: 'var(--color-border-emphasized)'},
      'size:sm': {fontSize: '13px', paddingInline: '14px'},
      'size:md': {fontSize: '15px', paddingInline: '20px'},
      'size:lg': {fontSize: '16px', paddingInline: '28px'},
    },
    token: {
      base: {borderRadius: '9999px'},
      'size:sm': {fontSize: '12.5px', paddingInline: '10px'},
      'size:md': {fontSize: '14px', paddingInline: '14px'},
    },
    badge: {
      base: {borderRadius: 'var(--radius-inner)', fontSize: '13px'},
      'variant:neutral': {color: 'var(--color-text-primary)'}, // 사진 위에서도 읽히게
    },
  },
});
