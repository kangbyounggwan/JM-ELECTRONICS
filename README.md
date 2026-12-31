# JM Electronics 홈페이지

## JM 공정관리 다운로드

[다운로드 센터](https://www.jmelectronics.kr/downloads)는 홈페이지 저장소의 공개 릴리즈에서 Windows 설치판과 변경 내역을 읽습니다. 홈페이지에 설치 파일을 커밋할 필요가 없습니다.

1. [릴리즈 관리](https://www.jmelectronics.kr/downloads/manage)에서 `JM-process-setup-x.y.z.exe`를 선택합니다. 브라우저가 파일명에서 버전을 읽고 Windows 실행 파일 헤더와 SHA-256을 확인합니다. 프로그램 자체의 버전과 배포할 파일이 일치하는지 담당자가 확인합니다.
2. 외부에 공개할 내용만 한 줄에 하나씩 작성합니다. 한국어와 영어 중 한 언어만 입력해도 됩니다.
3. **GitHub에서 게시 마무리**를 누릅니다. 홈페이지 저장소의 릴리즈 작성 권한이 있는 계정으로 로그인하고 새 태그 `jm-process-vx.y.z`와 설명을 확인합니다. 앞에서 선택한 설치 파일 한 개만 첨부하고 **Publish release**를 누릅니다.
4. 약 1분 뒤 다운로드 센터를 새로 고칩니다. 설치판을 직접 받아 Windows PowerShell의 `Get-FileHash -Algorithm SHA256 -LiteralPath '.\JM-process-setup-x.y.z.exe'` 결과를 원본과 비교합니다.

게시 이력에서 버전별 설명을 수정할 수 있습니다. 배포를 중단하면 GitHub에서도 해당 릴리즈를 비공개 초안으로 되돌리거나 회수하고 공개 다운로드 경로를 다시 확인하세요. 이미 설치한 프로그램과 별도 앱 업데이트 채널에는 영향을 주지 않습니다.

공개 목록은 최근 릴리즈 최대 100건에서 정식 버전을 선별하고 버전 번호가 큰 순서대로 표시합니다. 초안, 시험판, 파일명과 태그가 다른 항목, SHA-256이 불일치하는 항목은 제외합니다. 인증 토큰 없이 공개 정보만 조회합니다. 설치 파일은 GitHub에서 직접 전송합니다.

개발 환경은 Node.js 22.13 이상에서 `npm ci`, `npm run dev`로 시작합니다. 배포 전 `npm test`, `npm run lint`, `npm run build`를 실행합니다.

## React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
