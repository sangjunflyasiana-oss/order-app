/**
 * PRD 4.3.1 기준 메뉴 데이터
 * 필드: id, 이미지 URL, 음료명, 기본 가격, 간단 설명, 추가 옵션 배열(옵션명, 추가 금액)
 */
export const menuItems = [
  {
    id: 'americano-ice',
    imageUrl: '/images/americano-ice.png',
    name: '아메리카노(ICE)',
    basePrice: 4000,
    description: '시원한 아이스아메리카노',
    options: [
      { name: '샷추가', addPrice: 500 },
      { name: '시럽 추가', addPrice: 0 },
    ],
  },
  {
    id: 'americano-hot',
    imageUrl: '/images/americano-hot.png',
    name: '아메리카노(HOT)',
    basePrice: 4000,
    description: '따뜻한 핫 아메리카노',
    options: [
      { name: '샷추가', addPrice: 500 },
      { name: '시럽 추가', addPrice: 0 },
    ],
  },
  {
    id: 'cafe-latte',
    imageUrl: '/images/caffe-latte.png',
    name: '카페라떼',
    basePrice: 5000,
    description: '부드러운 카페라떼',
    options: [
      { name: '샷추가', addPrice: 500 },
      { name: '시럽 추가', addPrice: 0 },
    ],
  },
]
