# YLL Visual

![Three.js 0.160.1](https://img.shields.io/badge/Three.js-0.160.1-20232A?logo=threedotjs) ![JavaScript](https://img.shields.io/badge/JavaScript-Browser-F7DF1E?logo=javascript&logoColor=222) ![WebGL](https://img.shields.io/badge/WebGL-3D-990000?logo=webgl)

YLL 실험 장치의 배치와 센서 관측을 브라우저에서 살펴보는 발표용 3D 시각화입니다. 실물 사진을 바탕으로 Raspberry Pi 4B, SLAMTEC RPLIDAR C1, InnoMaker U20CAM-1080p-S1과 USB 배선을 재현했습니다.

## 실행

[ZIP 다운로드](https://github.com/Protocol314/YLL-Visual/archive/refs/heads/main.zip) 후 압축을 풀고 [`index.html`](index.html)을 Chrome에서 엽니다. Three.js가 포함되어 있어 설치나 인터넷 연결 없이 사용할 수 있습니다.

- **기기 구성**에서 장치를 회전시키고 부품 라벨을 클릭해 확대하거나 **분해 보기**로 배치를 살펴봅니다.
- **탐지 시뮬레이션**에서 카메라 시야, LiDAR 수평 스캔과 센서별 관측 결과를 비교합니다. 우측 상단 버튼으로 전체 화면을 켤 수 있습니다.

| 장면 | 관측 결과 |
| --- | --- |
| 평면 교차 | 카메라에 상자가 보이고 LiDAR 스캔 평면이 상자와 교차해 거리와 대응 결과가 표시됩니다. |
| 낮은 상자 | 카메라에 상자가 보이며 거리는 미확정으로 표시됩니다. |
| 시야 밖 | LiDAR가 카메라 시야 밖 상자까지의 거리를 표시합니다. |

탐지 표시는 가상 장면의 투영과 광선 교차로 계산합니다. Raspberry Pi 계측 및 녹화·재생 결과는 [YLL 현장 검증](https://github.com/Protocol314/YLL/blob/main/docs/23_PI_FIELD_RESULTS.md)에서 확인할 수 있습니다.

## 관련 프로젝트

- 연구 문서, 모델, 하드웨어와 Pi 실행 절차 · [YLL](https://github.com/Protocol314/YLL)
- Python 구현과 Colab 노트북 · [YLL-Python-Code](https://github.com/Protocol314/YLL-Python-Code)
- 공개 소스 파일과 커밋 이력 · [YLL 웹 아카이브](https://yll-code.jtech-co.workers.dev/)
