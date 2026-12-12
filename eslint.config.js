import ts from 'typescript-eslint'
import hooks from 'eslint-plugin-react-hooks'
export default [...ts.configs.recommended,{ignores:['dist/**','public/**','coverage/**','playwright-report/**']},{files:['src/**/*.tsx'],plugins:{'react-hooks':hooks},rules:{'react-hooks/rules-of-hooks':'error'}}]