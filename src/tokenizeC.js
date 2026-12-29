/**
 * @enum number
 */
export const State = {
  TopLevelContent: 1,
  AfterInclude: 2,
  InsideLineComment: 3,
  InsideDoubleQuoteString: 4,
  InsideBlockComment: 5,
  InsideQuotedHeader: 6,
}

export const StateMap = {
  [State.TopLevelContent]: 'TopLevelContent',
  [State.AfterInclude]: 'AfterInclude',
  [State.InsideLineComment]: 'InsideLineComment',
  [State.InsideDoubleQuoteString]: 'InsideDoubleQuoteString',
}

/**
 * @enum number
 */
export const TokenType = {
  Whitespace: 2,
  Punctuation: 3,
  CurlyOpen: 6,
  CurlyClose: 7,
  PropertyColon: 8,
  VariableName: 10,
  None: 57,
  LanguageConstant: 13,
  KeywordImport: 215,
  Unknown: 881,
  KeywordControl: 882,
  KeywordModifier: 883,
  KeywordReturn: 884,
  KeywordNew: 885,
  Numeric: 886,
  NewLine: 887,
  Include: 888,
  Import: 889,
  Keyword: 890,
  KeywordThis: 891,
  Comment: 892,
  PunctuationString: 893,
  String: 894,
  PlainText: 895,
  FunctionName: 896,
  KeywordOperator: 897,
  KeywordFunction: 898,
  Class: 899,
  KeywordVoid: 900,
  Type: 901,
  Macro: 902,
  PropertyName: 903,
}

export const TokenMap = {
  [TokenType.Whitespace]: 'Whitespace',
  [TokenType.Punctuation]: 'Punctuation',
  [TokenType.CurlyOpen]: 'Punctuation',
  [TokenType.PropertyColon]: 'Punctuation',
  [TokenType.VariableName]: 'VariableName',
  [TokenType.None]: 'None',
  [TokenType.Unknown]: 'Unknown',
  [TokenType.Numeric]: 'Numeric',
  [TokenType.NewLine]: 'NewLine',
  [TokenType.Include]: 'Include',
  [TokenType.Import]: 'Import',
  [TokenType.Keyword]: 'Keyword',
  [TokenType.Comment]: 'Comment',
  [TokenType.PunctuationString]: 'PunctuationString',
  [TokenType.String]: 'String',
  [TokenType.PlainText]: 'PlainText',
  [TokenType.KeywordImport]: 'KeywordImport',
  [TokenType.KeywordControl]: 'KeywordControl',
  [TokenType.KeywordModifier]: 'KeywordModifier',
  [TokenType.KeywordReturn]: 'KeywordReturn',
  [TokenType.KeywordNew]: 'KeywordNew',
  [TokenType.FunctionName]: 'Function',
  [TokenType.KeywordThis]: 'KeywordThis',
  [TokenType.KeywordOperator]: 'KeywordOperator',
  [TokenType.KeywordFunction]: 'KeywordFunction',
  [TokenType.KeywordVoid]: 'KeywordVoid',
  [TokenType.Class]: 'Class',
  [TokenType.LanguageConstant]: 'LanguageConstant',
  [TokenType.Type]: 'Type',
  [TokenType.Macro]: 'Macro',
  [TokenType.PropertyName]: 'PropertyName',
}

const RE_SELECTOR = /^[\.a-zA-Z\d\-\:>]+/
const RE_WHITESPACE = /^ +/
const RE_CURLY_OPEN = /^\{/
const RE_CURLY_CLOSE = /^\}/
const RE_PROPERTY_NAME = /^[a-zA-Z\-]+\b/
const RE_COLON = /^:/
const RE_PROPERTY_VALUE = /^[^;]+/
const RE_SEMICOLON = /^;/
const RE_COMMA = /^,/
const RE_ANYTHING = /^.+/s
const RE_NUMERIC = /^(?:0[xX][0-9a-fA-F]+|(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?)[uUlLfF]*/
const RE_ANYTHING_UNTIL_CLOSE_BRACE = /^[^\}]+/
const RE_INCLUDE = /^#include\b/
const RE_PREPROCESSOR = /^#[ \t]*[a-z]+\b/
const RE_CHAR_LITERAL = /^'(?:\\.?|[^'\\])+'/
const RE_IMPORT = /^<[^>]*>?/
const RE_KEYWORD =
  /^(?:while|volatile|void|unsigned|union|typedef|switch|struct|static|sizeof|signed|short|return|register|long|int|if|goto|for|float|extern|enum|else|double|do|default|continue|const|char|case|break|bool|auto)\b/
const RE_FUNCTION_NAME = /^[a-zA-Z_][a-zA-Z\d_]*(?=\s*\()/

const RE_LINE_COMMENT_START = /^\/\//
const RE_ANYTHING_UNTIL_END = /^.+/s
const RE_UNKNOWN_CHARACTER = /^./su
const RE_VARIABLE_NAME = /^[a-zA-Z_][a-zA-Z\d\_]*/
const RE_PUNCTUATION = /^[!&|\(\)=\+\-><\.:\/\{\};,\[\]\*\?]/
const RE_DOUBLE_QUOTE = /^"/
const RE_STRING_DOUBLE_QUOTE_CONTENT = /^(?:\\.?|[^"\\])+/
const RE_BLOCK_COMMENT_START = /^\/\*/
const RE_BLOCK_COMMENT_CONTENT = /^.+?(?=\*\/)/
const RE_BLOCK_COMMENT_END = /^\*\//
const RE_SLASH = /^\//

// Identifier context, evaluated against the text before the identifier and the text after it.
const RE_STRING_PREFIX_SUFFIX = /^['"]/
const RE_TAG_NAME_PREFIX = /\b(?:struct|union|enum)\s+$/
const RE_LINE_START = /^\s*$/
const RE_TYPEDEF_LINE = /^\s*(?:typedef\b|\})/
const RE_FOLLOWED_BY_SEMICOLON = /^\s*;/
const RE_FIELD_SUFFIX = /^\s*[;,\[:]/
const RE_DECLARATION_FOLLOWED_BY_NAME = /^\s+\**\s*[A-Za-z_]/
const RE_ALL_CAPS_NAME = /^[A-Z][A-Z\d_]+$/
// Brace kinds: "s" for a struct/union body, "o" for any other block.
const RE_STRUCT_BODY_PREFIX = /\b(?:struct|union)\b[^;{}()=]*$/

/**
 * @param {string} line
 * @param {number} index
 * @param {string} identifier
 * @param {string} braces
 */
const getIdentifierToken = (line, index, identifier, braces) => {
  const before = line.slice(0, index)
  const after = line.slice(index + identifier.length)
  // String and character literal prefixes such as L or u8.
  if (RE_STRING_PREFIX_SUFFIX.test(after)) {
    return TokenType.VariableName
  }
  if (RE_TAG_NAME_PREFIX.test(before)) {
    return TokenType.Type
  }
  if (braces.endsWith('s') && RE_FIELD_SUFFIX.test(after)) {
    return TokenType.PropertyName
  }
  if (identifier.length > 2 && identifier.endsWith('_t')) {
    return TokenType.Type
  }
  if (RE_ALL_CAPS_NAME.test(identifier)) {
    return TokenType.Macro
  }
  if (RE_TYPEDEF_LINE.test(line) && RE_FOLLOWED_BY_SEMICOLON.test(after)) {
    return TokenType.Type
  }
  if (RE_LINE_START.test(before) && RE_DECLARATION_FOLLOWED_BY_NAME.test(after)) {
    return TokenType.Type
  }
  return TokenType.VariableName
}

export const initialLineState = {
  state: State.TopLevelContent,
  tokens: [],
  braces: '',
}

export const hasArrayReturn = true

export const isEqualLineState = (lineStateA, lineStateB) => {
  return lineStateA.state === lineStateB.state && (lineStateA.braces ?? '') === (lineStateB.braces ?? '')
}

/**
 * @param {string} line
 */
export const tokenizeLine = (line, lineState) => {
  let next = null
  let index = 0
  let tokens = []
  let token = TokenType.None
  let state = lineState.state
  let braces = lineState.braces ?? ''
  while (index < line.length) {
    const part = line.slice(index)
    switch (state) {
      case State.TopLevelContent:
        if ((next = part.match(RE_KEYWORD))) {
          switch (next[0]) {
            case 'true':
            case 'false':
            case 'null':
              token = TokenType.LanguageConstant
              state = State.TopLevelContent
              break
            case 'as':
            case 'switch':
            case 'default':
            case 'case':
            case 'else':
            case 'if':
            case 'break':
            case 'throw':
            case 'for':
            case 'try':
            case 'catch':
            case 'finally':
            case 'continue':
            case 'while':
            case 'goto':
              token = TokenType.KeywordControl
              state = State.TopLevelContent
              break
            case 'return':
              token = TokenType.KeywordReturn
              state = State.TopLevelContent
              break
            case 'of':
              token = TokenType.KeywordOperator
              state = State.TopLevelContent
              break
            case 'void':
              token = TokenType.KeywordVoid
              state = State.TopLevelContent
              break
            default:
              token = TokenType.Keyword
              state = State.TopLevelContent
              break
          }
        } else if ((next = part.match(RE_WHITESPACE))) {
          token = TokenType.Whitespace
          state = State.TopLevelContent
        } else if ((next = part.match(RE_FUNCTION_NAME))) {
          token = TokenType.FunctionName
          state = State.TopLevelContent
        } else if ((next = part.match(RE_VARIABLE_NAME))) {
          token = getIdentifierToken(line, index, next[0], braces)
          state = State.TopLevelContent
        } else if ((next = part.match(RE_DOUBLE_QUOTE))) {
          token = TokenType.PunctuationString
          state = State.InsideDoubleQuoteString
        } else if ((next = part.match(RE_INCLUDE))) {
          token = TokenType.Include
          state = State.AfterInclude
        } else if ((next = part.match(RE_PREPROCESSOR))) {
          token = TokenType.Macro
          state = State.TopLevelContent
        } else if ((next = part.match(RE_CHAR_LITERAL))) {
          token = TokenType.String
          state = State.TopLevelContent
        } else if ((next = part.match(RE_SLASH))) {
          if ((next = part.match(RE_BLOCK_COMMENT_START))) {
            token = TokenType.Comment
            state = State.InsideBlockComment
          } else if ((next = part.match(RE_LINE_COMMENT_START))) {
            token = TokenType.Comment
            state = State.InsideLineComment
          } else {
            next = part.match(RE_SLASH)
            token = TokenType.Punctuation
            state = State.TopLevelContent
          }
        } else if ((next = part.match(RE_PUNCTUATION))) {
          token = TokenType.Punctuation
          state = State.TopLevelContent
          if (next[0] === '{') {
            braces += RE_STRUCT_BODY_PREFIX.test(line.slice(0, index)) ? 's' : 'o'
          } else if (next[0] === '}') {
            braces = braces.slice(0, -1)
          }
        } else if ((next = part.match(RE_NUMERIC))) {
          token = TokenType.Numeric
          state = State.TopLevelContent
        } else if ((next = part.match(RE_UNKNOWN_CHARACTER))) {
          token = TokenType.PlainText
          state = State.TopLevelContent
        } else {
          part //?
          throw new Error('no')
        }
        break
      case State.AfterInclude:
        if ((next = part.match(RE_WHITESPACE))) {
          token = TokenType.Whitespace
          state = State.AfterInclude
        } else if ((next = part.match(RE_DOUBLE_QUOTE))) {
          token = TokenType.PunctuationString
          state = State.InsideQuotedHeader
        } else if ((next = part.match(RE_IMPORT))) {
          token = TokenType.Import
          state = State.TopLevelContent
        } else {
          state = State.TopLevelContent
          continue
        }
        break
      case State.InsideLineComment:
        if ((next = part.match(RE_ANYTHING_UNTIL_END))) {
          token = TokenType.Comment
          state = State.TopLevelContent
        } else {
          throw new Error('no')
        }
        break
      case State.InsideQuotedHeader:
      case State.InsideDoubleQuoteString:
        if ((next = part.match(RE_STRING_DOUBLE_QUOTE_CONTENT))) {
          token = TokenType.String
        } else if ((next = part.match(RE_DOUBLE_QUOTE))) {
          token = TokenType.PunctuationString
          state = State.TopLevelContent
        } else {
          throw new Error('no')
        }
        break
      case State.InsideBlockComment:
        if ((next = part.match(RE_BLOCK_COMMENT_END))) {
          token = TokenType.Comment
          state = State.TopLevelContent
        } else if ((next = part.match(RE_BLOCK_COMMENT_CONTENT))) {
          token = TokenType.Comment
          state = State.InsideBlockComment
        } else if ((next = part.match(RE_ANYTHING_UNTIL_END))) {
          token = TokenType.Comment
          state = State.InsideBlockComment
        } else {
          throw new Error('no')
        }
        break
      default:
        throw new Error('no')
    }
    const tokenLength = next[0].length
    index += tokenLength
    tokens.push(token, tokenLength)
  }
  if (state === State.AfterInclude || state === State.InsideQuotedHeader) {
    state = State.TopLevelContent
  }
  // A double-quoted string cannot span lines unless the line ends with a backslash continuation.
  if (state === State.InsideDoubleQuoteString && !line.endsWith('\\')) {
    state = State.TopLevelContent
  }
  return {
    state,
    tokens,
    braces,
  }
}
